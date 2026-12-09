import { tokens } from '../../theme/tokens'

/**
 * Tokens de la paleta de referencia (skill dataviz), solo los roles que
 * usamos: todo el dashboard es de un solo hue (el violeta primario del
 * rediseño, W14.3) — ninguna gráfica aquí distingue series por
 * identidad, todas comparan magnitud (gasto por categoría, evolución en el
 * tiempo), así que un solo color es lo correcto (ver choosing-a-form.md:
 * "Compare magnitude... sequential (one hue)"; nominal bars nunca se
 * colorean por su valor).
 */
export interface ChartPalette {
  surface: string
  textPrimary: string
  textSecondary: string
  muted: string
  gridline: string
  baseline: string
  series: string
  seriesWash: string
}

// Superficie y texto salen de los tokens del rediseño (W14): la gráfica vive dentro de una tarjeta.
const LIGHT: ChartPalette = {
  surface: tokens.light.surface,
  textPrimary: tokens.light.textPrimary,
  textSecondary: tokens.light.textSecondary,
  muted: '#898781',
  gridline: '#e1e0d9',
  baseline: '#c3c2b7',
  series: tokens.light.primary,
  seriesWash: tokens.light.primarySoft,
}

const DARK: ChartPalette = {
  surface: tokens.dark.surface,
  textPrimary: tokens.dark.textPrimary,
  textSecondary: tokens.dark.textSecondary,
  muted: '#898781',
  gridline: '#2c2c2a',
  baseline: '#383835',
  series: tokens.dark.primary,
  seriesWash: tokens.dark.primarySoft,
}

export function getChartPalette(mode: 'light' | 'dark'): ChartPalette {
  return mode === 'dark' ? DARK : LIGHT
}
