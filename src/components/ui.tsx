// ============================================================
//  FabiPam — Componentes de interfaz reutilizables
// ============================================================
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native';
import { cardShadow, colors, font, radius, spacing } from '../theme';
import type { Persona, RangoPrecio } from '../types';

// ---------- Botón ----------
type BotonProps = {
  titulo: string;
  onPress: () => void;
  variante?: 'primario' | 'secundario' | 'fantasma' | 'peligro';
  deshabilitado?: boolean;
  cargando?: boolean;
  style?: ViewStyle;
};

export function Boton({
  titulo,
  onPress,
  variante = 'primario',
  deshabilitado,
  cargando,
  style,
}: BotonProps) {
  const fondo =
    variante === 'primario'
      ? colors.primary
      : variante === 'peligro'
      ? colors.danger
      : variante === 'secundario'
      ? colors.cardAlt
      : 'transparent';
  const texto =
    variante === 'primario' || variante === 'peligro'
      ? colors.textOnPrimary
      : colors.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado || cargando}
      style={({ pressed }) => [
        styles.boton,
        { backgroundColor: fondo, opacity: deshabilitado ? 0.5 : pressed ? 0.85 : 1 },
        variante === 'fantasma' && styles.botonFantasma,
        style,
      ]}>
      {cargando ? (
        <ActivityIndicator color={texto} />
      ) : (
        <Text style={[styles.botonTexto, { color: texto }]}>{titulo}</Text>
      )}
    </Pressable>
  );
}

// ---------- Tarjeta ----------
export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// ---------- Input ----------
export function Input({
  etiqueta,
  style,
  ...props
}: TextInputProps & { etiqueta?: string }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      {etiqueta ? <Text style={styles.label}>{etiqueta}</Text> : null}
      <TextInput
        placeholderTextColor={colors.textMuted}
        style={[styles.input, style]}
        {...props}
      />
    </View>
  );
}

// ---------- Etiqueta de tipo de comida ----------
export function Tag({ texto }: { texto: string }) {
  return (
    <View style={styles.tag}>
      <Text style={styles.tagTexto}>{texto}</Text>
    </View>
  );
}

// ---------- Badge de precio ($ $$ $$$) ----------
export function PrecioBadge({ rango }: { rango: RangoPrecio | null }) {
  if (!rango) return null;
  return (
    <Text style={styles.precio}>
      <Text style={{ color: colors.success }}>{'$'.repeat(rango)}</Text>
      <Text style={{ color: colors.border }}>{'$'.repeat(3 - rango)}</Text>
    </Text>
  );
}

// ---------- Badge de a quién le gusta ----------
export function PersonaBadges({
  fabi,
  pame,
}: {
  fabi: boolean;
  pame: boolean;
}) {
  if (!fabi && !pame) return null;
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {fabi && (
        <View style={[styles.personaBadge, { backgroundColor: colors.fabi }]}>
          <Text style={styles.personaTexto}>💙 Fabi</Text>
        </View>
      )}
      {pame && (
        <View style={[styles.personaBadge, { backgroundColor: colors.pame }]}>
          <Text style={styles.personaTexto}>💗 Pame</Text>
        </View>
      )}
    </View>
  );
}

export function etiquetaPersona(p: Persona): string {
  return p === 'fabi' ? '💙 Fabi' : p === 'pame' ? '💗 Pame' : '💜 Ambos';
}

// ---------- Estado vacío ----------
export function EmptyState({
  emoji,
  titulo,
  subtitulo,
}: {
  emoji: string;
  titulo: string;
  subtitulo?: string;
}) {
  return (
    <View style={styles.empty}>
      <Text style={{ fontSize: 52, marginBottom: spacing.sm }}>{emoji}</Text>
      <Text style={styles.emptyTitulo}>{titulo}</Text>
      {subtitulo ? <Text style={styles.emptySub}>{subtitulo}</Text> : null}
    </View>
  );
}

// ---------- Cargando ----------
export function Cargando({ texto }: { texto?: string }) {
  return (
    <View style={styles.empty}>
      <ActivityIndicator size="large" color={colors.primary} />
      {texto ? <Text style={styles.emptySub}>{texto}</Text> : null}
    </View>
  );
}

// ---------- Aviso (faltan llaves / error) ----------
export function Aviso({ texto }: { texto: string }) {
  return (
    <View style={styles.aviso}>
      <Text style={styles.avisoTexto}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  boton: {
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonFantasma: { borderWidth: 1.5, borderColor: colors.primary },
  botonTexto: { fontSize: font.body, fontWeight: '700' },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...cardShadow,
  },
  label: {
    fontSize: font.small,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: font.body,
    color: colors.text,
  },
  tag: {
    backgroundColor: colors.cardAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  tagTexto: { fontSize: font.small, color: colors.primaryDark, fontWeight: '600' },
  precio: { fontSize: font.body, fontWeight: '800', letterSpacing: 1 },
  personaBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  personaTexto: { color: '#fff', fontSize: font.tiny, fontWeight: '700' },
  empty: { alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  emptyTitulo: {
    fontSize: font.h3,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: font.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  aviso: {
    backgroundColor: colors.warningBg,
    borderRadius: radius.md,
    padding: spacing.md,
    margin: spacing.lg,
    borderWidth: 1,
    borderColor: '#F0DDA0',
  },
  avisoTexto: { color: '#7A5C00', fontSize: font.small, lineHeight: 19 },
});
