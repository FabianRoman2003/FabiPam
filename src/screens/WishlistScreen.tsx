// ============================================================
//  Pantalla: Wishlist (lugares por probar)
// ============================================================
import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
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
  const [datos, setDatos] = useState<WishlistItem[]>([]);
  const [cargando, setCargando] = useState(true);
  const [nuevo, setNuevo] = useState('');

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
    const nombre = nuevo.trim();
    if (!nombre) return;
    try {
      await crearWishlist({ nombre, direccion: null, nota: null, foto_url: null, osm_id: null });
      setNuevo('');
      cargar();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? '');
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
    // Lo pasamos a Favoritos (prefill) y lo quitamos de la wishlist
    navigation.navigate('AgregarRestaurante', {
      prefill: { nombre: item.nombre, direccion: item.direccion, osm_id: item.osm_id },
    });
    eliminarWishlist(item.id).then(cargar);
  }

  if (cargando) return <Cargando />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {!SUPABASE_LISTO && <Aviso texto="⚠️ Pega tus llaves de Supabase (SETUP.md)." />}

      <View style={{ padding: spacing.lg, paddingBottom: spacing.sm, flexDirection: 'row', gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Input
            placeholder="Agregar lugar por probar..."
            value={nuevo}
            onChangeText={setNuevo}
            onSubmitEditing={agregar}
            returnKeyType="done"
            style={{ marginBottom: 0 }}
          />
        </View>
        <Boton titulo="＋" onPress={agregar} style={{ paddingHorizontal: spacing.lg }} />
      </View>

      <FlatList
        data={datos}
        keyExtractor={i => i.id}
        contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, paddingBottom: 40 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.nombre}>{item.nombre}</Text>
              {item.direccion ? (
                <Text style={styles.dir} numberOfLines={1}>📍 {item.direccion}</Text>
              ) : null}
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
              subtitulo="Agreguen lugares que quieren probar, o mándenlos desde Explorar Cbba."
            />
          ) : null
        }
      />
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
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
