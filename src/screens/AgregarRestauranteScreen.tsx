// ============================================================
//  Pantalla: Agregar restaurante favorito
//   · Buscador OpenStreetMap (gratis) para autollenar
//   · O todo a mano. Foto desde galería/cámara.
// ============================================================
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Aviso, Boton, Card, Input, Tag } from '../components/ui';
import { SUPABASE_LISTO } from '../config/env';
import { elegirFotoGaleria, tomarFotoCamara } from '../services/fotos';
import { crearRestaurante } from '../services/restaurantes';
import { buscarLugares } from '../services/osm';
import { colors, font, radius, spacing } from '../theme';
import type { LugarOSM, RangoPrecio } from '../types';
import type { RootStackParamList } from '../navigation/types';

const TIPOS_RAPIDOS = [
  'Pizza',
  'Pollo',
  'Hamburguesa',
  'Sushi',
  'Almuerzo',
  'Parrilla',
  'Café',
  'Heladería',
];

export default function AgregarRestauranteScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'AgregarRestaurante'>>();
  const prefill = route.params?.prefill;
  const insets = useSafeAreaInsets();

  const [nombre, setNombre] = useState('');
  const [tipoComida, setTipoComida] = useState('');
  const [direccion, setDireccion] = useState('');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [osmId, setOsmId] = useState<string | null>(null);
  const [rango, setRango] = useState<RangoPrecio | null>(null);
  const [notas, setNotas] = useState('');
  const [fotoUrl, setFotoUrl] = useState<string | null>(null);
  const [fabi, setFabi] = useState(false);
  const [pame, setPame] = useState(false);

  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [resultados, setResultados] = useState<LugarOSM[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // Rellenar si vino desde "Explorar Cbba"
  useEffect(() => {
    if (!prefill) return;
    if (prefill.nombre) setNombre(prefill.nombre);
    if (prefill.direccion) setDireccion(prefill.direccion);
    if (prefill.tipo_comida) setTipoComida(prefill.tipo_comida);
    if (prefill.lat != null) setLat(prefill.lat);
    if (prefill.lng != null) setLng(prefill.lng);
    if (prefill.osm_id) setOsmId(prefill.osm_id);
  }, [prefill]);

  async function buscar() {
    if (textoBusqueda.trim().length < 3) {
      Alert.alert('Escribe al menos 3 letras para buscar.');
      return;
    }
    setBuscando(true);
    try {
      setResultados(await buscarLugares(textoBusqueda));
    } catch (e: any) {
      Alert.alert('No se pudo buscar', e?.message ?? 'Revisa tu internet.');
    } finally {
      setBuscando(false);
    }
  }

  function elegirResultado(l: LugarOSM) {
    setNombre(l.nombre);
    setDireccion(l.direccion ?? '');
    setLat(l.lat);
    setLng(l.lng);
    setOsmId(l.osm_id);
    if (l.tipo) setTipoComida(l.tipo);
    setResultados([]);
    setTextoBusqueda('');
  }

  async function ponerFoto(desde: 'galeria' | 'camara') {
    try {
      const uri =
        desde === 'galeria' ? await elegirFotoGaleria() : await tomarFotoCamara();
      if (uri) setFotoUrl(uri);
    } catch (e: any) {
      Alert.alert('No se pudo abrir la foto', e?.message ?? '');
    }
  }

  async function guardar() {
    if (!nombre.trim()) {
      Alert.alert('Falta el nombre', 'Ponle un nombre al restaurante.');
      return;
    }
    setGuardando(true);
    try {
      await crearRestaurante({
        nombre: nombre.trim(),
        tipo_comida: tipoComida.trim() || null,
        direccion: direccion.trim() || null,
        lat,
        lng,
        rango_precio: rango,
        foto_url: fotoUrl,
        notas: notas.trim() || null,
        le_gusta_fabi: fabi,
        le_gusta_pame: pame,
        osm_id: osmId,
      });
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('No se pudo guardar', e?.message ?? 'Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  if (!SUPABASE_LISTO) {
    return (
      <Aviso texto="⚠️ Aún faltan las llaves de Supabase en src/config/env.ts. Pégalas para poder guardar restaurantes." />
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: 60 + insets.bottom }}
      keyboardShouldPersistTaps="handled">
      {/* Buscador OSM */}
      <Card style={{ marginBottom: spacing.lg }}>
        <Text style={styles.seccion}>🔎 Buscar en el mapa (opcional, gratis)</Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Input
              placeholder="Ej: Pollos Copacabana"
              value={textoBusqueda}
              onChangeText={setTextoBusqueda}
              onSubmitEditing={buscar}
              returnKeyType="search"
              style={{ marginBottom: 0 }}
            />
          </View>
          <Boton
            titulo="Buscar"
            onPress={buscar}
            cargando={buscando}
            style={{ paddingHorizontal: spacing.lg }}
          />
        </View>
        {resultados.map(l => (
          <Pressable
            key={l.osm_id}
            onPress={() => elegirResultado(l)}
            style={styles.resultado}>
            <Text style={styles.resNombre}>{l.nombre}</Text>
            {l.direccion ? (
              <Text style={styles.resDir} numberOfLines={1}>
                📍 {l.direccion}
              </Text>
            ) : null}
          </Pressable>
        ))}
      </Card>

      {/* Datos */}
      <Input etiqueta="Nombre *" value={nombre} onChangeText={setNombre} placeholder="Nombre del restaurante" />

      <Text style={styles.label}>Tipo de comida</Text>
      <View style={styles.chips}>
        {TIPOS_RAPIDOS.map(t => (
          <Pressable key={t} onPress={() => setTipoComida(t)}>
            <View style={[styles.chip, tipoComida === t && styles.chipOn]}>
              <Text style={[styles.chipTxt, tipoComida === t && styles.chipTxtOn]}>
                {t}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
      <Input value={tipoComida} onChangeText={setTipoComida} placeholder="o escríbelo tú" />

      <Input etiqueta="Dirección" value={direccion} onChangeText={setDireccion} placeholder="Zona, calle..." />

      {/* Rango de precio */}
      <Text style={styles.label}>Rango de precio</Text>
      <View style={[styles.chips, { marginBottom: spacing.md }]}>
        {([1, 2, 3] as RangoPrecio[]).map(n => (
          <Pressable key={n} onPress={() => setRango(rango === n ? null : n)}>
            <View style={[styles.precioChip, rango === n && styles.chipOn]}>
              <Text style={[styles.precioTxt, rango === n && styles.chipTxtOn]}>
                {'$'.repeat(n)}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>

      {/* A quién le gusta */}
      <Text style={styles.label}>¿A quién le gusta?</Text>
      <View style={[styles.chips, { marginBottom: spacing.md }]}>
        <Pressable onPress={() => setFabi(v => !v)}>
          <View style={[styles.chip, fabi && { backgroundColor: colors.fabi, borderColor: colors.fabi }]}>
            <Text style={[styles.chipTxt, fabi && { color: '#fff' }]}>💙 Fabi</Text>
          </View>
        </Pressable>
        <Pressable onPress={() => setPame(v => !v)}>
          <View style={[styles.chip, pame && { backgroundColor: colors.pame, borderColor: colors.pame }]}>
            <Text style={[styles.chipTxt, pame && { color: '#fff' }]}>💗 Pame</Text>
          </View>
        </Pressable>
      </View>

      {/* Foto */}
      <Text style={styles.label}>Foto (opcional)</Text>
      {fotoUrl ? (
        <Image source={{ uri: fotoUrl }} style={styles.fotoPreview} />
      ) : null}
      <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md }}>
        <Boton titulo="🖼️ Galería" variante="secundario" onPress={() => ponerFoto('galeria')} style={{ flex: 1 }} />
        <Boton titulo="📷 Cámara" variante="secundario" onPress={() => ponerFoto('camara')} style={{ flex: 1 }} />
      </View>

      <Input etiqueta="Notas" value={notas} onChangeText={setNotas} placeholder="Lo que sea: '¡el mejor sillpancho!'" multiline />

      <Boton titulo="💾 Guardar restaurante" onPress={guardar} cargando={guardando} style={{ marginTop: spacing.sm }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  seccion: { fontSize: font.body, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  label: { fontSize: font.small, fontWeight: '700', color: colors.text, marginBottom: spacing.xs },
  resultado: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.sm,
  },
  resNombre: { fontSize: font.body, fontWeight: '700', color: colors.text },
  resDir: { fontSize: font.small, color: colors.textMuted, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: colors.card,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipTxt: { fontSize: font.small, color: colors.text, fontWeight: '600' },
  chipTxtOn: { color: '#fff' },
  precioChip: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 22,
    paddingVertical: 8,
    backgroundColor: colors.card,
  },
  precioTxt: { fontSize: font.h3, color: colors.success, fontWeight: '800' },
  fotoPreview: {
    width: '100%',
    height: 180,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.cardAlt,
  },
});
