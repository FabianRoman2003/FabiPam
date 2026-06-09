// ============================================================
//  Pantalla: Historial (dónde ya comieron)
// ============================================================
import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Aviso, Cargando, EmptyState, etiquetaPersona } from '../components/ui';
import { SUPABASE_LISTO } from '../config/env';
import { eliminarHistorial, listarHistorial } from '../services/historial';
import { colors, font, radius, spacing } from '../theme';
import type { HistorialItem } from '../types';

function fechaBonita(iso: string): string {
  // iso = YYYY-MM-DD
  const [y, m, d] = iso.split('-');
  const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${d} ${meses[Number(m) - 1] ?? ''} ${y}`;
}

export default function HistorialScreen() {
  const [datos, setDatos] = useState<HistorialItem[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    if (!SUPABASE_LISTO) {
      setCargando(false);
      return;
    }
    try {
      setDatos(await listarHistorial());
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

  function borrar(item: HistorialItem) {
    Alert.alert('Borrar del historial', `¿Borrar "${item.nombre_restaurante}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: async () => {
          await eliminarHistorial(item.id);
          cargar();
        },
      },
    ]);
  }

  if (cargando) return <Cargando />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {!SUPABASE_LISTO && <Aviso texto="⚠️ Pega tus llaves de Supabase (SETUP.md)." />}
      <FlatList
        data={datos}
        keyExtractor={i => i.id}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
        renderItem={({ item }) => (
          <Pressable onLongPress={() => borrar(item)} style={styles.card}>
            <View style={styles.fecha}>
              <Text style={styles.fechaTxt}>{fechaBonita(item.comido_en)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.nombre}>{item.nombre_restaurante}</Text>
              <Text style={styles.quien}>{etiquetaPersona(item.quien)}</Text>
              {item.nota ? <Text style={styles.nota}>{item.nota}</Text> : null}
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          SUPABASE_LISTO ? (
            <EmptyState
              emoji="📖"
              titulo="Aún sin historial"
              subtitulo="Cuando coman en un favorito, toquen “Comimos aquí” en su detalle."
            />
          ) : null
        }
        ListHeaderComponent={
          datos.length > 0 ? (
            <Text style={styles.tip}>Mantén presionado para borrar 🗑️</Text>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.md,
    alignItems: 'center',
  },
  fecha: {
    backgroundColor: colors.cardAlt,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    minWidth: 78,
    alignItems: 'center',
  },
  fechaTxt: { fontSize: font.small, fontWeight: '700', color: colors.primaryDark },
  nombre: { fontSize: font.body, fontWeight: '700', color: colors.text },
  quien: { fontSize: font.small, color: colors.textMuted, marginTop: 2 },
  nota: { fontSize: font.small, color: colors.text, fontStyle: 'italic', marginTop: 2 },
  tip: { fontSize: font.tiny, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.md },
});
