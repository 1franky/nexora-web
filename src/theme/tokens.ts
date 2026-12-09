/**
 * Tokens del rediseño visual (W14, plan-rediseno-visual.md sección 3).
 * Única fuente de colores, formas y sombras: el tema MUI y los componentes
 * de `components/ui` leen de aquí (vía `theme.palette.nexora` o importando
 * las constantes). Los nombres son los mismos que usa Android (A16).
 */
export type ColorMode = 'light' | 'dark'

export interface NexoraTokens {
  background: string
  surface: string
  /** Diálogos y navegación flotante. */
  surfaceRaised: string
  /** Pista del control segmentado, chips, botón de ícono gris. */
  surfaceMuted: string
  /** Divisores y borde de tarjetas en oscuro. */
  outline: string
  /** Borde de campos de formulario: ≥ 3:1 contra surface (WCAG 1.4.11), más fuerte que outline. */
  fieldOutline: string
  primary: string
  onPrimary: string
  /** Botón tonal, banners. */
  primarySoft: string
  onPrimarySoft: string
  textPrimary: string
  textSecondary: string
  textTertiary: string
  income: string
  expense: string
  warning: string
  /** Inicio → fin del degradado de la tarjeta hero. */
  heroGradient: readonly [string, string]
  /** Sombra de tarjetas/superficies; en oscuro no hay sombra (se usa borde `outline`). */
  elevation: string
}

export const tokens: Record<ColorMode, NexoraTokens> = {
  light: {
    background: '#F3F4F8',
    surface: '#FFFFFF',
    surfaceRaised: '#FFFFFF',
    surfaceMuted: '#ECEEF3',
    outline: '#E6E8EF',
    fieldOutline: '#8A90A0',
    primary: '#6C4BF4',
    onPrimary: '#FFFFFF',
    primarySoft: '#EDE9FE',
    onPrimarySoft: '#5B3BE0',
    textPrimary: '#14151A',
    textSecondary: '#6B7080',
    textTertiary: '#9AA0AE',
    income: '#16A34A',
    expense: '#DC2626',
    warning: '#F59E0B',
    heroGradient: ['#7857FA', '#5B3FD9'],
    elevation: '0 1px 2px rgba(20,21,26,.04), 0 8px 24px rgba(20,21,26,.06)',
  },
  dark: {
    background: '#0E0F14',
    surface: '#181A22',
    surfaceRaised: '#20232D',
    surfaceMuted: '#262A36',
    outline: '#2C303C',
    fieldOutline: '#6E7383',
    // Estilo M3: violeta claro con texto oscuro, para que botones y FAB pasen 4.5:1.
    primary: '#A48BFF',
    onPrimary: '#14151A',
    primarySoft: '#2A2350',
    onPrimarySoft: '#C9BBFF',
    textPrimary: '#F2F3F7',
    textSecondary: '#A0A5B4',
    textTertiary: '#6E7383',
    income: '#34D399',
    expense: '#F87171',
    warning: '#FBBF24',
    heroGradient: ['#6A4FE0', '#3F2BA8'],
    elevation: 'none',
  },
}

/** Radios en px (no multiplicadores de `theme.shape`). */
export const radii = {
  card: 20,
  dialog: 24,
  button: 999,
  iconTile: 14,
  chip: 999,
  input: 14,
} as const

/**
 * Texto e íconos sobre degradados (hero, tarjetas): blanco fijo en ambos
 * modos. No usar onPrimary aquí: en oscuro es casi negro y el degradado sigue
 * siendo violeta oscuro.
 */
export const onGradient = '#FFFFFF'

export interface CategoryColor {
  key: string
  /** Color del ícono. */
  main: string
  /** Fondo tenue del cuadro: el color al 12 % (claro) / 18 % (oscuro) sobre `surface`, precalculado. */
  tint: string
}

/** Paleta de categorías; la asignación por id la hace `pickByKey` (pickColor.ts). */
export const categoryPalette: Record<ColorMode, readonly CategoryColor[]> = {
  light: [
    { key: 'green', main: '#16A34A', tint: '#E3F4E9' },
    { key: 'red', main: '#DC2626', tint: '#FBE5E5' },
    { key: 'pink', main: '#DB2777', tint: '#FBE5EF' },
    { key: 'blue', main: '#2563EB', tint: '#E5ECFD' },
    { key: 'orange', main: '#EA580C', tint: '#FCEBE2' },
    { key: 'violet', main: '#7C3AED', tint: '#EFE7FD' },
    { key: 'teal', main: '#0D9488', tint: '#E2F2F1' },
    { key: 'amber', main: '#D97706', tint: '#FAEFE1' },
  ],
  dark: [
    { key: 'green', main: '#34D399', tint: '#1D3B37' },
    { key: 'red', main: '#F87171', tint: '#402A30' },
    { key: 'pink', main: '#F472B6', tint: '#402A3D' },
    { key: 'blue', main: '#60A5FA', tint: '#253349' },
    { key: 'orange', main: '#FB923C', tint: '#413027' },
    { key: 'violet', main: '#A78BFA', tint: '#322E49' },
    { key: 'teal', main: '#2DD4BF', tint: '#1C3B3E' },
    { key: 'amber', main: '#FBBF24', tint: '#413822' },
  ],
}

export interface CardGradient {
  key: string
  colors: readonly [string, string]
}

/**
 * Degradados de tarjeta física (iguales en ambos modos: la tarjeta es un
 * objeto, no una superficie). Todos pasan 4.5:1 con texto blanco en ambos
 * extremos (tests/contrast.test.ts).
 */
export const cardGradients: readonly CardGradient[] = [
  { key: 'blue', colors: ['#3B6FE0', '#1E3FA8'] },
  { key: 'violet', colors: ['#8452F5', '#6D28D9'] },
  { key: 'green', colors: ['#047857', '#064E3B'] },
  { key: 'pink', colors: ['#DB2777', '#9D174D'] },
  { key: 'orange', colors: ['#C2410C', '#7C2D12'] },
  { key: 'graphite', colors: ['#4B5563', '#1F2937'] },
]

export function linearGradient([from, to]: readonly [string, string]): string {
  return `linear-gradient(135deg, ${from} 0%, ${to} 100%)`
}

/** Medidas de layout compartidas por el shell y los componentes flotantes. */
export const layout = {
  /** Espacio que el contenido reserva abajo en móvil para no quedar bajo la barra inferior flotante. */
  bottomNavClearance: 96,
  drawerWidth: 260,
} as const
