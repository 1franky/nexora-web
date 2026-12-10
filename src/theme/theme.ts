import type { CSSProperties } from 'react'
import { createTheme, type Theme } from '@mui/material/styles'
import type { ResolvedThemeMode } from './ThemeModeContext'
import { radii, tokens, type NexoraTokens } from './tokens'

declare module '@mui/material/styles' {
  interface Palette {
    /** Tokens crudos del modo activo, para lo que la paleta MUI no modela (surfaceMuted, primarySoft, heroGradient…). */
    nexora: NexoraTokens
  }
  interface PaletteOptions {
    nexora?: NexoraTokens
  }
  interface TypographyVariants {
    amount: CSSProperties
    heroAmount: CSSProperties
  }
  interface TypographyVariantsOptions {
    amount?: CSSProperties
    heroAmount?: CSSProperties
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    amount: true
    heroAmount: true
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides {
    /** Secundario: violeta muy claro con texto violeta. */
    tonal: true
  }
}

/** Cifras de ancho fijo: los montos alinean en columnas y no "bailan" al cambiar. */
const tabularNums = { fontVariantNumeric: 'tabular-nums' } as const

const FONT_FAMILY = '"Roboto", "Helvetica", "Arial", sans-serif'

export function createNexoraTheme(mode: ResolvedThemeMode): Theme {
  const t = tokens[mode]
  const isDark = mode === 'dark'
  // Claro: sombra suave sin borde. Oscuro: sin sombra, borde de 1 px.
  const surfaceDepth = isDark ? { boxShadow: 'none', border: `1px solid ${t.outline}` } : { boxShadow: t.elevation, border: 'none' }

  return createTheme({
    palette: {
      mode,
      nexora: t,
      primary: { main: t.primary, contrastText: t.onPrimary },
      secondary: { main: t.income, contrastText: '#FFFFFF' },
      success: { main: t.income },
      error: { main: t.expense },
      warning: { main: t.warning },
      background: { default: t.background, paper: t.surface },
      text: { primary: t.textPrimary, secondary: t.textSecondary, disabled: t.textTertiary },
      divider: t.outline,
    },
    // Base para `sx={{ borderRadius: n }}` (n × 14). Tarjetas/botones fijan su radio en px abajo.
    shape: { borderRadius: radii.input },
    typography: {
      fontFamily: FONT_FAMILY,
      // h4 es el título de página en todas las pantallas.
      h4: { fontSize: '1.875rem', fontWeight: 700, letterSpacing: '-0.01em' },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 700 },
      subtitle1: { fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
      // Variantes propias: MUI no les pone fuente ni interlineado, y dentro de un <button>
      // (filas y tiles clickeables) el navegador no los hereda: saldrían en Arial y más arriba.
      amount: { fontFamily: FONT_FAMILY, fontSize: '1rem', fontWeight: 600, lineHeight: 1.5, ...tabularNums },
      heroAmount: { fontFamily: FONT_FAMILY, fontSize: '2.25rem', fontWeight: 700, lineHeight: 1.15, ...tabularNums },
    },
    components: {
      MuiTypography: {
        defaultProps: { variantMapping: { amount: 'span', heroAmount: 'p' } },
      },
      MuiPaper: {
        styleOverrides: {
          // En oscuro MUI aclara el papel con un degradado según elevación; el token surfaceRaised ya cumple ese papel.
          root: { backgroundImage: 'none' },
          outlined: { borderRadius: radii.card, ...surfaceDepth },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: { borderRadius: radii.card, ...surfaceDepth },
        },
      },
      MuiCardContent: {
        styleOverrides: { root: { padding: 20, '&:last-child': { paddingBottom: 20 } } },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: radii.button, paddingInline: 20 },
          sizeLarge: { paddingBlock: 12, fontSize: '1rem' },
        },
        variants: [
          {
            props: { variant: 'tonal' },
            style: {
              backgroundColor: t.primarySoft,
              color: t.onPrimarySoft,
              '&:hover': { backgroundColor: t.primarySoft, filter: 'brightness(0.97)' },
            },
          },
        ],
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: radii.chip, fontWeight: 500 },
          filled: ({ ownerState }) =>
            ownerState.color === 'default' || !ownerState.color ? { backgroundColor: t.surfaceMuted } : {},
        },
      },
      MuiToggleButtonGroup: {
        // Estilo "segmentado": píldora gris con la opción activa como píldora de superficie.
        styleOverrides: {
          root: { backgroundColor: t.surfaceMuted, borderRadius: radii.button, padding: 4, gap: 4 },
          grouped: {
            border: 'none',
            borderRadius: `${radii.button}px !important`,
            margin: 0,
          },
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            border: 'none',
            textTransform: 'none',
            fontWeight: 600,
            color: t.textSecondary,
            paddingInline: 16,
            '&.Mui-selected, &.Mui-selected:hover': {
              backgroundColor: isDark ? t.surfaceRaised : t.surface,
              color: t.textPrimary,
              boxShadow: isDark ? 'none' : '0 1px 3px rgba(20,21,26,.12)',
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: { borderRadius: radii.dialog, backgroundColor: t.surfaceRaised, border: isDark ? `1px solid ${t.outline}` : 'none' },
        },
      },
      MuiDialogTitle: { styleOverrides: { root: { fontWeight: 700 } } },
      MuiDialogActions: { styleOverrides: { root: { padding: '8px 24px 20px' } } },
      MuiPopover: { styleOverrides: { paper: { borderRadius: radii.input } } },
      MuiMenu: { styleOverrides: { paper: { backgroundColor: t.surfaceRaised } } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: { borderRadius: radii.input },
          notchedOutline: { borderColor: t.fieldOutline },
        },
      },
      MuiAppBar: {
        defaultProps: { elevation: 0, color: 'inherit' },
        styleOverrides: { root: { backgroundColor: t.background, color: t.textPrimary } },
      },
      MuiDrawer: {
        styleOverrides: { paper: { backgroundColor: t.surface, borderRight: 'none', backgroundImage: 'none' } },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: { borderRadius: radii.button, backgroundColor: t.surfaceMuted },
          bar: { borderRadius: radii.button },
        },
      },
      MuiAlert: { styleOverrides: { root: { borderRadius: radii.input } } },
    },
  })
}
