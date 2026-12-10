import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import AppCard from './AppCard'
import { radii } from '../../theme/tokens'

interface StatTileProps {
  label: string
  value: string
  /** Ícono tenue arriba de la etiqueta (opcional). */
  icon?: ReactNode
  /** Línea pequeña bajo el valor (p. ej. "3 días", "↓ 78 % vs nov"). */
  caption?: ReactNode
  /** Tono del valor cuando el signo importa (ej. balance mensual negativo). */
  tone?: 'default' | 'positive' | 'negative'
  /** Si se pasa, el tile completo se vuelve clickeable (ej. llevar a su detalle). */
  onClick?: () => void
}

const toneColor = { default: 'text.primary', positive: 'success.main', negative: 'error.main' } as const

/**
 * Tile de estadística: ícono tenue, etiqueta en sentence case sin dos puntos
 * y valor con cifras tabulares (plan W14: montos con cifras tabulares, para
 * que los tiles en fila alineen).
 */
export default function StatTile({ label, value, icon, caption, tone = 'default', onClick }: StatTileProps) {
  return (
    <AppCard onClick={onClick} sx={{ height: '100%', minWidth: 0, '& .MuiCardContent-root': { p: { xs: 1.25, sm: 2.5 } } }}>
      {icon && (
        <Box
          aria-hidden
          sx={(theme) => ({
            width: 36,
            height: 36,
            mb: 1.5,
            display: 'grid',
            placeItems: 'center',
            borderRadius: `${radii.iconTile - 4}px`,
            bgcolor: theme.palette.nexora.primarySoft,
            color: theme.palette.nexora.onPrimarySoft,
            '& svg': { fontSize: 20 },
          })}
        >
          {icon}
        </Box>
      )}
      {/* En filas de 3 a 360 px la etiqueta (hasta «Prom. semanal») debe caber en una línea: letra y relleno menores en xs; la elipsis solo es último recurso. */}
      <Typography
        variant="body2"
        sx={{ color: 'text.secondary', fontSize: { xs: '0.75rem', sm: '0.875rem' }, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
      >
        {label}
      </Typography>
      <Typography variant="amount" component="p" sx={{ fontSize: { xs: '1rem', sm: '1.375rem' }, fontWeight: 700, color: toneColor[tone] }}>
        {value}
      </Typography>
      {caption && (
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {caption}
        </Typography>
      )}
    </AppCard>
  )
}
