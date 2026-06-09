// ============================================================
//  Pantalla: Detalle de un restaurante + sus platos favoritos
// ============================================================
import React, { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Boton,
  Cargando,
  Input,
  PersonaBadges,
  PrecioBadge,
  Tag,
} from '../components/ui';
import { elegirFotoGaleria } from '../services/fotos';
import { crearHistorial } from '../services/historial';
import { crearPlato, eliminarPlato, listarPlatos } from '../services/platos';
import {
  actualizarRestaurante,
  eliminarRestaurante,
  obtenerRestaurante,
} from '../services/restaurantes';
import { colors, font, radius, spacing } from '../theme';
import type { Plato, Restaurante } from '../types';
import type { RootStackParamList } from '../navigation/types';

export default function RestauranteDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'RestauranteDetail'>>();
  const { id } = route.params;
  const insets = useSafeAreaInsets();

  const [rest, setRest] = useState<Restaurante | null>(null);
  const [platos, setPlatos] = useState<Plato[]>([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(false);

  // form plato
  const [pNombre, setPNombre] = useState('');
  const [pPrecio, setPPrecio] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pFoto, setPFoto] = useState<string | null>(null);
  const [pFabi, setPFabi] = useState(false);
  const [pPame, setPPame] = useState(false);
  const [guardandoPlato, setGuardandoPlato] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const [r, ps] = await Promise.all([
        obtenerRestaurante(id),
        listarPlatos(id),
      ]);
      setRest(r);
      setPlatos(ps);
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo cargar.');
    } finally {
      setCargando(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  async function toggleGusta(quien: 'fabi' | 'pame') {
    if (!rest) return;
    const cambios =
      quien === 'fabi'
        ? { le_gusta_fabi: !rest.le_gusta_fabi }
        : { le_gusta_pame: !rest.le_gusta_pame };
    setRest({ ...rest, ...cambios }); // optimista
    try {
      await actualizarRestaurante(rest.id, cambios);
    } catch {
      cargar(); // si falla, recargamos el estado real
    }
  }

  function comimosAqui() {
    if (!rest) return;
    const registrar = async (quien: 'fabi' | 'pame' | 'ambos') => {
      try {
        await crearHistorial({
          restaurante_id: rest.id,
          nombre_restaurante: rest.nombre,
          comido_en: new Date().toISOString().slice(0, 10),
          quien,
          nota: null,
        });
        Alert.alert('¡Guardado! 😋', 'Se agregó al historial.');
      } catch (e: any) {
        Alert.alert('Error', e?.message ?? '');
      }
    };
    Alert.alert('¿Quién comió aquí?', undefined, [
      { text: '💙 Fabi', onPress: () => registrar('fabi') },
      { text: '💗 Pame', onPress: () => registrar('pame') },
      { text: '💜 Ambos', onPress: () => registrar('ambos') },
    ]);
  }

  function confirmarEliminar() {
    if (!rest) return;
    Alert.alert('Eliminar restaurante', `¿Borrar "${rest.nombre}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await eliminarRestaurante(rest.id);
            navigation.goBack();
          } catch (e: any) {
            Alert.alert('Error', e?.message ?? '');
          }
        },
      },
    ]);
  }

  async function agregarPlato() {
    if (!pNombre.trim()) {
      Alert.alert('Falta el nombre del plato');
      return;
    }
    setGuardandoPlato(true);
    try {
      await crearPlato({
        restaurante_id: id,
        nombre: pNombre.trim(),
        descripcion: pDesc.trim() || null,
        precio: pPrecio ? Number(pPrecio.replace(',', '.')) : null,
        foto_url: pFoto,
        le_gusta_fabi: pFabi,
        le_gusta_pame: pPame,
      });
      // limpiar y cerrar
      setPNombre('');
      setPPrecio('');
      setPDesc('');
      setPFoto(null);
      setPFabi(false);
      setPPame(false);
      setModal(false);
      cargar();
    } catch (e: any) {
      Alert.alert('No se pudo guardar', e?.message ?? '');
    } finally {
      setGuardandoPlato(false);
    }
  }

  function borrarPlato(plato: Plato) {
    Alert.alert('Eliminar plato', `¿Borrar "${plato.nombre}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await eliminarPlato(plato.id);
          cargar();
        },
      },
    ]);
  }

  if (cargando) return <Cargando />;
  if (!rest)
    return (
      <View style={styles.centro}>
        <Text style={styles.mut}>No se encontró el restaurante.</Text>
      </View>
    );

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 40 + insets.bottom }}>
      {/* Cabecera con foto */}
      <View style={styles.hero}>
        {rest.foto_url ? (
          <Image source={{ uri: rest.foto_url }} style={styles.heroImg} />
        ) : (
          <Text style={{ fontSize: 70 }}>🍽️</Text>
        )}
      </View>

      <View style={{ padding: spacing.lg }}>
        <Text style={styles.nombre}>{rest.nombre}</Text>
        <View style={styles.filaInfo}>
          {rest.tipo_comida ? <Tag texto={rest.tipo_comida} /> : null}
          <PrecioBadge rango={rest.rango_precio} />
        </View>
        {rest.direccion ? <Text style={styles.dir}>📍 {rest.direccion}</Text> : null}
        {rest.notas ? <Text style={styles.notas}>“{rest.notas}”</Text> : null}

        {/* Le gusta a... (toggle) */}
        <Text style={styles.label}>¿A quién le gusta?</Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md }}>
          <Pressable onPress={() => toggleGusta('fabi')}>
            <View style={[styles.gustaChip, rest.le_gusta_fabi && { backgroundColor: colors.fabi, borderColor: colors.fabi }]}>
              <Text style={[styles.gustaTxt, rest.le_gusta_fabi && { color: '#fff' }]}>💙 Fabi</Text>
            </View>
          </Pressable>
          <Pressable onPress={() => toggleGusta('pame')}>
            <View style={[styles.gustaChip, rest.le_gusta_pame && { backgroundColor: colors.pame, borderColor: colors.pame }]}>
              <Text style={[styles.gustaTxt, rest.le_gusta_pame && { color: '#fff' }]}>💗 Pame</Text>
            </View>
          </Pressable>
        </View>

        <Boton titulo="✅ Comimos aquí" variante="secundario" onPress={comimosAqui} />

        {/* Platos favoritos */}
        <View style={styles.platosHeader}>
          <Text style={styles.seccion}>🍴 Platos favoritos</Text>
          <Pressable onPress={() => setModal(true)}>
            <Text style={styles.agregar}>＋ Agregar</Text>
          </Pressable>
        </View>

        {platos.length === 0 ? (
          <Text style={styles.mut}>Aún no agregaron platos. Toca “＋ Agregar”.</Text>
        ) : (
          platos.map(p => (
            <View key={p.id} style={styles.plato}>
              {p.foto_url ? (
                <Image source={{ uri: p.foto_url }} style={styles.platoFoto} />
              ) : (
                <View style={[styles.platoFoto, styles.platoFotoVacia]}>
                  <Text style={{ fontSize: 24 }}>🍛</Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.platoNombre}>{p.nombre}</Text>
                {p.descripcion ? (
                  <Text style={styles.mut} numberOfLines={2}>{p.descripcion}</Text>
                ) : null}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 4 }}>
                  {p.precio != null ? (
                    <Text style={styles.precio}>{p.precio} Bs</Text>
                  ) : null}
                  <PersonaBadges fabi={p.le_gusta_fabi} pame={p.le_gusta_pame} />
                </View>
              </View>
              <Pressable onPress={() => borrarPlato(p)} hitSlop={10}>
                <Text style={styles.borrar}>🗑️</Text>
              </Pressable>
            </View>
          ))
        )}

        <Boton
          titulo="🗑️ Eliminar restaurante"
          variante="peligro"
          onPress={confirmarEliminar}
          style={{ marginTop: spacing.xl }}
        />
      </View>

      {/* Modal agregar plato */}
      <Modal visible={modal} animationType="slide" transparent onRequestClose={() => setModal(false)}>
        <View style={styles.modalFondo}>
          <View style={styles.modalCard}>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + spacing.md }}>
              <Text style={styles.seccion}>Nuevo plato favorito</Text>
              <Input etiqueta="Nombre *" value={pNombre} onChangeText={setPNombre} placeholder="Ej: Silpancho" />
              <Input etiqueta="Precio (Bs)" value={pPrecio} onChangeText={setPPrecio} placeholder="25" keyboardType="numeric" />
              <Input etiqueta="Descripción" value={pDesc} onChangeText={setPDesc} placeholder="Lo que tiene / por qué les gusta" multiline />

              {pFoto ? <Image source={{ uri: pFoto }} style={styles.platoPreview} /> : null}
              <Boton
                titulo="🖼️ Foto del plato (opcional)"
                variante="secundario"
                onPress={async () => {
                  const u = await elegirFotoGaleria();
                  if (u) setPFoto(u);
                }}
                style={{ marginBottom: spacing.md }}
              />

              <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md }}>
                <Pressable onPress={() => setPFabi(v => !v)} style={{ flex: 1 }}>
                  <View style={[styles.gustaChip, { alignItems: 'center' }, pFabi && { backgroundColor: colors.fabi, borderColor: colors.fabi }]}>
                    <Text style={[styles.gustaTxt, pFabi && { color: '#fff' }]}>💙 Fabi</Text>
                  </View>
                </Pressable>
                <Pressable onPress={() => setPPame(v => !v)} style={{ flex: 1 }}>
                  <View style={[styles.gustaChip, { alignItems: 'center' }, pPame && { backgroundColor: colors.pame, borderColor: colors.pame }]}>
                    <Text style={[styles.gustaTxt, pPame && { color: '#fff' }]}>💗 Pame</Text>
                  </View>
                </Pressable>
              </View>

              <Boton titulo="Guardar plato" onPress={agregarPlato} cargando={guardandoPlato} />
              <Boton titulo="Cancelar" variante="fantasma" onPress={() => setModal(false)} style={{ marginTop: spacing.sm }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  hero: {
    height: 200,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroImg: { width: '100%', height: '100%' },
  nombre: { fontSize: font.h1, fontWeight: '800', color: colors.text },
  filaInfo: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  dir: { fontSize: font.body, color: colors.textMuted, marginTop: spacing.sm },
  notas: { fontSize: font.body, color: colors.text, fontStyle: 'italic', marginTop: spacing.sm },
  label: { fontSize: font.small, fontWeight: '700', color: colors.text, marginTop: spacing.lg, marginBottom: spacing.xs },
  gustaChip: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.card,
  },
  gustaTxt: { fontSize: font.body, color: colors.text, fontWeight: '700' },
  platosHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  seccion: { fontSize: font.h3, fontWeight: '800', color: colors.text },
  agregar: { fontSize: font.body, color: colors.primary, fontWeight: '700' },
  mut: { fontSize: font.small, color: colors.textMuted },
  plato: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    alignItems: 'center',
  },
  platoFoto: { width: 54, height: 54, borderRadius: radius.sm, backgroundColor: colors.cardAlt },
  platoFotoVacia: { alignItems: 'center', justifyContent: 'center' },
  platoNombre: { fontSize: font.body, fontWeight: '700', color: colors.text },
  precio: { fontSize: font.small, fontWeight: '800', color: colors.success },
  borrar: { fontSize: 20 },
  modalFondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    maxHeight: '88%',
  },
  platoPreview: { width: '100%', height: 150, borderRadius: radius.md, marginBottom: spacing.sm, backgroundColor: colors.cardAlt },
});
