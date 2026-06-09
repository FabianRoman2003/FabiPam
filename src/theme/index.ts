// ============================================================
//  FabiPam — Tema visual REVOLUCIONARIO 🧡
//  Paleta NARANJA PASTEL: durazno, melocotón, crema cálida.
//  Acentos azul/rosa para Fabi & Pame (contraste vivo con el naranja).
// ============================================================

export const colors = {
  // Fondos (crema durazno cálido)
  bg: '#FFF6EC',
  bgWarm: '#FFEEDD',
  card: '#FFFFFF',
  cardAlt: '#FFF0E1', // durazno muy claro

  // Marca — naranja pastel
  primary: '#FF8C42', // naranja pastel cálido (botones, acentos)
  primaryDark: '#F06A1E',
  primarySoft: '#FFE2C9', // pastel claro (fondos suaves de chips)
  accent: '#FFB570', // durazno
  accent2: '#FFD6A5', // melocotón claro
  glow: '#FFC78A', // brillo cálido para halos

  // Personas (contrastan con el naranja)
  fabi: '#3E6FF0', // azul
  pame: '#F0588E', // rosa coral
  ambos: '#B06AB3', // morado

  // Texto (marrón cálido en vez de gris frío)
  text: '#4A3424',
  textMuted: '#A98B72',
  textOnPrimary: '#FFFFFF',

  // Utilitarios
  border: '#F6E3D0',
  shadow: '#E8915A', // sombra NARANJA (efecto cálido)
  success: '#3FA34D',
  warning: '#E0A100',
  warningBg: '#FFF3D6',
  danger: '#E5544B',
  star: '#FFB300',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 22, // esquinas bien redondeadas (look moderno)
  xl: 30,
  pill: 999,
} as const;

export const font = {
  h1: 28,
  h2: 22,
  h3: 18,
  body: 15,
  small: 13,
  tiny: 11,
} as const;

// Sombra cálida reutilizable (naranja, no gris)
export const cardShadow = {
  shadowColor: colors.shadow,
  shadowOpacity: 0.18,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 6 },
  elevation: 4,
} as const;

// Sombra de "glow" naranja más marcada (para la tarjeta estrella)
export const glowShadow = {
  shadowColor: colors.primary,
  shadowOpacity: 0.32,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 },
  elevation: 8,
} as const;
