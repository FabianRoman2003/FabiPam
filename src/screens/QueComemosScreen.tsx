// ============================================================
//  Pantalla ESTRELLA: "¿Qué comemos hoy?" (ruleta)
//   Sortea uno de sus restaurantes favoritos, con filtros.
// ============================================================
import React, { useCallback, useRef, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Aviso, Boton, PersonaBadges, PrecioBadge, Tag } from '../components/ui';
import { SUPABASE_LISTO } from '../config/env';
import { listarRestaurantes } from '../services/restaurantes';
import { colors, font, glowShadow, radius, spacing } from '../theme';
import type { RangoPrecio, Restaurante } from '../types';

type Quien = 'cualquiera' | 'fabi' | 'pame';

export default function QueComemosScreen() {
  const navigation = useNavigation();
  const [todos, setTodos] = useState<Restaurante[]>([]);
  const [quien, setQuien] = useState<Quien>('cualquiera');
  const [precio, setPrecio] = useState<RangoPrecio | null>(null);
  const [resultado, setResultado] = useState<Restaurante | null>(null);
  const [girando, setGirando] = useState(false);
  const intervalo = useRef<ReturnType<typeof setInterval> | null>(null);

  useFocusEffect(
    useCallback(() => {
      let activo = true;
      if (SUPABASE_LISTO) {
        listarRestaurantes()
          .then(r => activo && setTodos(r))
          .catch(() => {});
      }
      return () => {
        activo = false;
        if (intervalo.current) clearInterval(intervalo.current);
      };
    }, []),
  );

  function candidatos(): Restaurante[] {
    return todos.filter(r => {
      if (quien === 'fabi' && !r.le_gusta_fabi) return false;
      if (quien === 'pame' && !r.le_gusta_pame) return false;
      if (precio && r.rango_precio && r.rango_precio > precio) return false;
      return true;
    });
  }

  function girar() {
    const pool = candidatos();
    if (pool.length === 0) {
      Alert.alert(
        'Sin opciones',
        todos.length === 0
          ? 'Primero agreguen restaurantes en la pestaña Favoritos. 😊'
          : 'Ningún favorito cumple esos filtros. Prueba aflojarlos.',
      );
      return;
    }
    setGirando(true);
    let vueltas = 0;
    const total = 16 + Math.floor(Math.random() * 8);
    if (intervalo.current) clearInterval(intervalo.current);
    intervalo.current = setInterval(() => {
      setResultado(pool[Math.floor(Math.random() * pool.length)]);
      vueltas++;
      if (vueltas >= total) {
        if (intervalo.current) clearInterval(intervalo.current);
        setResultado(pool[Math.floor(Math.random() * pool.length)]);
        setGirando(false);
      }
    }, 85);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Decoración de fondo (blobs naranja pastel) */}
      <View style={styles.blobTop} pointerEvents="none" />
      <View style={styles.blobBottom} pointerEvents="none" />

      <ScrollView contentContainerStyle={styles.cont}>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeTxt}>🧡 FABIPAM</Text>
        </View>
        <Text style={styles.titulo}>¿Qué comemos hoy? 🍽️</Text>
        <Text style={styles.sub}>Deja que la suerte decida por ustedes 💕</Text>

      {!SUPABASE_LISTO && (
        <Aviso texto="⚠️ Pega tus llaves de Supabase en src/config/env.ts (ver SETUP.md) para que la ruleta funcione." />
      )}

      {/* Filtros */}
      <Text style={styles.label}>¿Para quién?</Text>
      <View style={styles.fila}>
        {(['cualquiera', 'fabi', 'pame'] as Quien[]).map(q => (
          <Pressable key={q} onPress={() => setQuien(q)} style={{ flex: 1 }}>
            <View style={[styles.chip, quien === q && styles.chipOn]}>
              <Text style={[styles.chipTxt, quien === q && styles.chipTxtOn]}>
                {q === 'cualquiera' ? '😋 Los 2' : q === 'fabi' ? '💙 Fabi' : '💗 Pame'}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Presupuesto máximo</Text>
      <View style={styles.fila}>
        {([1, 2, 3] as RangoPrecio[]).map(n => (
          <Pressable key={n} onPress={() => setPrecio(precio === n ? null : n)} style={{ flex: 1 }}>
            <View style={[styles.chip, precio === n && styles.chipOn]}>
              <Text style={[styles.chipTxt, precio === n && styles.chipTxtOn]}>{'$'.repeat(n)}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      {/* Resultado */}
      <View style={styles.resultadoBox}>
        {resultado ? (
          <Pressable
            disabled={girando}
            onPress={() => navigation.navigate('RestauranteDetail', { id: resultado.id })}
            style={[styles.resCard, girando && { opacity: 0.85 }]}>
            <View style={styles.resFoto}>
              {resultado.foto_url ? (
                <Image source={{ uri: resultado.foto_url }} style={styles.resImg} />
              ) : (
                <Text style={{ fontSize: 56 }}>🍽️</Text>
              )}
            </View>
            <Text style={styles.resNombre}>{resultado.nombre}</Text>
            <View style={styles.resInfo}>
              {resultado.tipo_comida ? <Tag texto={resultado.tipo_comida} /> : null}
              <PrecioBadge rango={resultado.rango_precio} />
            </View>
            <PersonaBadges fabi={resultado.le_gusta_fabi} pame={resultado.le_gusta_pame} />
            {!girando && <Text style={styles.tocar}>Toca para ver el detalle →</Text>}
          </Pressable>
        ) : (
          <View style={styles.placeholder}>
            <Text style={{ fontSize: 64 }}>🎲</Text>
            <Text style={styles.placeholderTxt}>Toca el botón y descúbranlo</Text>
          </View>
        )}
      </View>

        <Boton
          titulo={girando ? 'Girando...' : resultado ? '🔄 Otra vez' : '🎲 ¡Sorpréndannos!'}
          onPress={girar}
          cargando={girando}
          style={styles.botonGirar}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  cont: { padding: spacing.lg, paddingBottom: 60 },
  // Blobs decorativos de fondo (naranja pastel)
  blobTop: {
    position: 'absolute',
    top: -90,
    right: -70,
    width: 240,
    height: 240,
    borderRadius: 999,
    backgroundColor: colors.accent2,
    opacity: 0.55,
  },
  blobBottom: {
    position: 'absolute',
    bottom: -60,
    left: -80,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: colors.glow,
    opacity: 0.4,
  },
  heroBadge: {
    alignSelf: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: spacing.sm,
  },
  heroBadgeTxt: { fontSize: font.tiny, fontWeight: '900', color: colors.primaryDark, letterSpacing: 2 },
  titulo: { fontSize: font.h1, fontWeight: '900', color: colors.text, textAlign: 'center' },
  sub: { fontSize: font.body, color: colors.textMuted, textAlign: 'center', marginTop: 4, marginBottom: spacing.lg },
  label: { fontSize: font.small, fontWeight: '700', color: colors.text, marginTop: spacing.md, marginBottom: spacing.xs },
  fila: { flexDirection: 'row', gap: spacing.sm },
  chip: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: colors.card,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipTxt: { fontSize: font.small, color: colors.text, fontWeight: '700' },
  chipTxtOn: { color: '#fff' },
  resultadoBox: { marginTop: spacing.xl, minHeight: 280, justifyContent: 'center' },
  resCard: {
    ...glowShadow,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  resFoto: {
    width: 120,
    height: 120,
    borderRadius: radius.lg,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  resImg: { width: '100%', height: '100%' },
  resNombre: { fontSize: font.h2, fontWeight: '900', color: colors.text, textAlign: 'center' },
  resInfo: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginVertical: spacing.sm },
  tocar: { fontSize: font.small, color: colors.primary, fontWeight: '700', marginTop: spacing.md },
  placeholder: { alignItems: 'center' },
  placeholderTxt: { fontSize: font.body, color: colors.textMuted, marginTop: spacing.sm },
  botonGirar: { ...glowShadow, marginTop: spacing.xl, paddingVertical: 18, borderRadius: radius.lg },
});
