// ============================================================
//  Pantalla: Favoritos (lista de restaurantes curados por ellos)
// ============================================================
import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { RestauranteCard } from '../components/RestauranteCard';
import { Aviso, Cargando, EmptyState } from '../components/ui';
import { SUPABASE_LISTO } from '../config/env';
import { listarRestaurantes } from '../services/restaurantes';
import { colors, font, radius, spacing } from '../theme';
import type { Restaurante } from '../types';

export default function FavoritosScreen() {
  const navigation = useNavigation();
  const [datos, setDatos] = useState<Restaurante[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    if (!SUPABASE_LISTO) {
      setCargando(false);
      return;
    }
    try {
      setError(null);
      setDatos(await listarRestaurantes());
    } catch (e: any) {
      setError(e?.message ?? 'No se pudieron cargar los restaurantes.');
    } finally {
      setCargando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {!SUPABASE_LISTO && (
        <Aviso texto="⚠️ Pega tus llaves de Supabase en src/config/env.ts para empezar a guardar restaurantes. Mira el archivo SETUP.md." />
      )}
      {error && <Aviso texto={`No se pudo cargar: ${error}`} />}

      {cargando ? (
        <Cargando texto="Cargando sus favoritos..." />
      ) : (
        <FlatList
          data={datos}
          keyExtractor={i => i.id}
          contentContainerStyle={{ padding: spacing.lg, paddingBottom: 90 }}
          refreshControl={
            <RefreshControl refreshing={false} onRefresh={cargar} tintColor={colors.primary} />
          }
          renderItem={({ item }) => (
            <RestauranteCard
              restaurante={item}
              onPress={() =>
                navigation.navigate('RestauranteDetail', { id: item.id })
              }
            />
          )}
          ListEmptyComponent={
            SUPABASE_LISTO ? (
              <EmptyState
                emoji="🍽️"
                titulo="Aún no hay favoritos"
                subtitulo="Toca el botón + para agregar su primer restaurante."
              />
            ) : null
          }
        />
      )}

      {/* Botón flotante para agregar */}
      <Pressable
        style={styles.fab}
        onPress={() => navigation.navigate('AgregarRestaurante')}>
        <Text style={styles.fabTxt}>＋</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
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
});
