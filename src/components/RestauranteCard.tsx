// ============================================================
//  Tarjeta de un restaurante para las listas
// ============================================================
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { cardShadow, colors, font, radius, spacing } from '../theme';
import type { Restaurante } from '../types';
import { PersonaBadges, PrecioBadge, Tag } from './ui';

// Emoji segun el tipo de comida (decora cuando no hay foto)
function emojiComida(tipo?: string | null): string {
  const t = (tipo ?? '').toLowerCase();
  if (/pizza/.test(t)) return '🍕';
  if (/pollo|broaster|chicken/.test(t)) return '🍗';
  if (/burger|hamburg/.test(t)) return '🍔';
  if (/sushi|japon/.test(t)) return '🍣';
  if (/taco|mexic/.test(t)) return '🌮';
  if (/helado|ice/.test(t)) return '🍦';
  if (/café|cafe|coffee/.test(t)) return '☕';
  if (/pasta|italia/.test(t)) return '🍝';
  if (/parrilla|carne|asado|churrasco/.test(t)) return '🥩';
  if (/sopa|caldo|api/.test(t)) return '🍲';
  if (/pique|salteñ|bolivia|almuerzo/.test(t)) return '🍽️';
  return '🍴';
}

export function RestauranteCard({
  restaurante,
  onPress,
}: {
  restaurante: Restaurante;
  onPress: () => void;
}) {
  const r = restaurante;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}>
      <View style={styles.foto}>
        {r.foto_url ? (
          <Image source={{ uri: r.foto_url }} style={styles.img} />
        ) : (
          <Text style={{ fontSize: 34 }}>{emojiComida(r.tipo_comida)}</Text>
        )}
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.nombre} numberOfLines={1}>
          {r.nombre}
        </Text>

        <View style={styles.fila}>
          {r.tipo_comida ? <Tag texto={r.tipo_comida} /> : null}
          <PrecioBadge rango={r.rango_precio} />
        </View>

        {r.direccion ? (
          <Text style={styles.direccion} numberOfLines={1}>
            📍 {r.direccion}
          </Text>
        ) : null}

        <View style={{ marginTop: spacing.xs }}>
          <PersonaBadges fabi={r.le_gusta_fabi} pame={r.le_gusta_pame} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.md,
    ...cardShadow,
  },
  foto: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  img: { width: '100%', height: '100%' },
  nombre: { fontSize: font.h3, fontWeight: '800', color: colors.text },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: 4,
  },
  direccion: { fontSize: font.small, color: colors.textMuted, marginTop: 4 },
});
