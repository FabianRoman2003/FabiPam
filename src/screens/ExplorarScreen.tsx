// ============================================================
//  Pantalla: Explorar Cochabamba
//   Lista TODOS los restaurantes de la ciudad (OpenStreetMap, gratis).
//   Desde aquí los agregan a Favoritos o a la Wishlist.
// ============================================================
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Boton, Cargando, EmptyState, Input, Tag } from '../components/ui';
import { listarRestaurantesCochabamba } from '../services/osm';
import { crearWishlist } from '../services/wishlist';
import { SUPABASE_LISTO } from '../config/env';
import { colors, font, radius, spacing } from '../theme';
import type { LugarOSM } from '../types';

export default function ExplorarScreen() {
  const navigation = useNavigation();
  const [lugares, setLugares] = useState<LugarOSM[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState('');

  async function cargar() {
    setCargando(true);
    setError(null);
    try {
      setLugares(await listarRestaurantesCochabamba());
    } catch (e: any) {
      setError(e?.message ?? 'No se pudo conectar con OpenStreetMap.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  const visibles = useMemo(() => {
    const f = filtro.trim().toLowerCase();
    if (!f) return lugares;
    return lugares.filter(l => l.nombre.toLowerCase().includes(f));
  }, [filtro, lugares]);

  async function aWishlist(l: LugarOSM) {
    if (!SUPABASE_LISTO) {
      Alert.alert('Faltan las llaves de Supabase', 'Revisa SETUP.md.');
      return;
    }
    try {
      await crearWishlist({
        nombre: l.nombre,
        direccion: l.direccion,
        nota: null,
        foto_url: null,
        osm_id: l.osm_id,
      });
      Alert.alert('⭐ Agregado a Wishlist', `"${l.nombre}" quedó en su lista de por probar.`);
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? '');
    }
  }

  function aFavoritos(l: LugarOSM) {
    navigation.navigate('AgregarRestaurante', {
      prefill: {
        nombre: l.nombre,
        direccion: l.direccion,
        lat: l.lat,
        lng: l.lng,
        osm_id: l.osm_id,
        tipo_comida: l.tipo,
      },
    });
  }

  if (cargando) return <Cargando texto="Buscando restaurantes en Cochabamba..." />;

  if (error) {
    return (
      <View style={styles.centro}>
        <EmptyState
          emoji="📡"
          titulo="No se pudo cargar"
          subtitulo={error}
        />
        <Boton titulo="Reintentar" onPress={cargar} style={{ marginTop: spacing.md, paddingHorizontal: spacing.xxl }} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: spacing.lg, paddingBottom: spacing.sm }}>
        <Input
          placeholder="🔎 Filtrar por nombre..."
          value={filtro}
          onChangeText={setFiltro}
          style={{ marginBottom: 0 }}
        />
        <Text style={styles.contador}>
          {visibles.length} de {lugares.length} lugares · datos de OpenStreetMap
        </Text>
      </View>

      <FlatList
        data={visibles}
        keyExtractor={i => i.osm_id}
        contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, paddingBottom: 40 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.nombre}>{item.nombre}</Text>
            <View style={styles.fila}>
              {item.tipo ? <Tag texto={item.tipo} /> : null}
            </View>
            {item.direccion ? (
              <Text style={styles.dir} numberOfLines={1}>📍 {item.direccion}</Text>
            ) : null}
            <View style={styles.acciones}>
              <Boton titulo="❤️ Favorito" variante="secundario" onPress={() => aFavoritos(item)} style={{ flex: 1 }} />
              <Boton titulo="⭐ Wishlist" variante="fantasma" onPress={() => aWishlist(item)} style={{ flex: 1 }} />
            </View>
          </View>
        )}
        ListEmptyComponent={
          <EmptyState emoji="🔍" titulo="Sin resultados" subtitulo="Prueba con otro nombre." />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, padding: spacing.lg },
  contador: { fontSize: font.tiny, color: colors.textMuted, marginTop: spacing.sm },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  nombre: { fontSize: font.h3, fontWeight: '800', color: colors.text },
  fila: { flexDirection: 'row', gap: spacing.sm, marginTop: 4 },
  dir: { fontSize: font.small, color: colors.textMuted, marginTop: 6 },
  acciones: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
});
