// ============================================================
//  Pantalla: Wishlist (lugares por probar)
// ============================================================
import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Aviso, Boton, Cargando, EmptyState, Input } from '../components/ui';
import { SUPABASE_LISTO } from '../config/env';
import {
  crearWishlist,
  eliminarWishlist,
  listarWishlist,
} from '../services/wishlist';
import { colors, font, radius, spacing } from '../theme';
import type { WishlistItem } from '../types';

export default function WishlistScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [datos, setDatos] = useState<WishlistItem[]>([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(false);
  const [nombre, setNombre] = useState('');
  const [nota, setNota] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    if (!SUPABASE_LISTO) {
      setCargando(false);
      return;
    }
    try {
      setDatos(await listarWishlist());
    } catch {
    } finally {
      setCargando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  async function agregar() {
    if (!nombre.trim()) {
      Alert.alert('Falta el nombre del lugar');
      return;
    }
    setGuardando(true);
    try {
      await crearWishlist({
        nombre: nombre.trim(),
        direccion: null,
        nota: nota.trim() || null,
        foto_url: null,
        osm_id: null,
      });
      setNombre('');
      setNota('');
      setModal(false);
      cargar();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? '');
    } finally {
      setGuardando(false);
    }
  }

  function borrar(item: WishlistItem) {
    Alert.alert('Quitar de Wishlist', `¿Quitar "${item.nombre}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar',
        style: 'destructive',
        onPress: async () => {
          await eliminarWishlist(item.id);
          cargar();
        },
      },
    ]);
  }

  function probado(item: WishlistItem) {
    navigation.navigate('AgregarRestaurante', {
      prefill: { nombre: item.nombre, direccion: item.direccion, osm_id: item.osm_id },
    });
    eliminarWishlist(item.id).then(cargar);
  }

  if (cargando) return <Cargando />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {!SUPABASE_LISTO && <Aviso texto="⚠️ Pega tus llaves de Supabase (SETUP.md)." />}

      <FlatList
        data={datos}
        keyExtractor={i => i.id}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 100 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.nombre}>{item.nombre}</Text>
              {item.direccion ? (
                <Text style={styles.dir} numberOfLines={1}>📍 {item.direccion}</Text>
              ) : null}
              {item.nota ? <Text style={styles.nota}>“{item.nota}”</Text> : null}
            </View>
            <Pressable onPress={() => probado(item)} hitSlop={8} style={styles.iconBtn}>
              <Text style={{ fontSize: 18 }}>✅</Text>
            </Pressable>
            <Pressable onPress={() => borrar(item)} hitSlop={8} style={styles.iconBtn}>
              <Text style={{ fontSize: 18 }}>🗑️</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          SUPABASE_LISTO ? (
            <EmptyState
              emoji="⭐"
              titulo="Wishlist vacía"
              subtitulo="Toca el botón ＋ para anotar un lugar que quieran probar."
            />
          ) : null
        }
      />

      {/* Botón flotante para agregar */}
      <Pressable style={styles.fab} onPress={() => setModal(true)}>
        <Text style={styles.fabTxt}>＋</Text>
      </Pressable>

      {/* Modal agregar */}
      <Modal visible={modal} animationType="slide" transparent onRequestClose={() => setModal(false)}>
        <View style={styles.modalFondo}>
          <View style={[styles.modalCard, { paddingBottom: insets.bottom + spacing.xl }]}>
            <Text style={styles.modalTitulo}>⭐ Nuevo lugar por probar</Text>
            <Input
              etiqueta="Nombre *"
              value={nombre}
              onChangeText={setNombre}
              placeholder="Ej: La nueva pizzería del centro"
              autoFocus
            />
            <Input
              etiqueta="Nota (opcional)"
              value={nota}
              onChangeText={setNota}
              placeholder="Por qué quieren ir, qué pedir..."
              multiline
            />
            <Boton titulo="Guardar" onPress={agregar} cargando={guardando} />
            <Boton titulo="Cancelar" variante="fantasma" onPress={() => setModal(false)} style={{ marginTop: spacing.sm }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  nombre: { fontSize: font.body, fontWeight: '700', color: colors.text },
  dir: { fontSize: font.small, color: colors.textMuted, marginTop: 2 },
  nota: { fontSize: font.small, color: colors.text, fontStyle: 'italic', marginTop: 2 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 60,
    height: 60,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  fabTxt: { color: '#fff', fontSize: 34, fontWeight: '300', marginTop: -2 },
  modalFondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  modalTitulo: { fontSize: font.h3, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
});
