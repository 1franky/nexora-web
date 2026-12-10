import LinearProgress from '@mui/material/LinearProgress'
import type { Theme } from '@mui/material/styles'
import { progressOf, type ProgressLevel } from './progress'

interface ProgressBarProps {
  used: number
  total: number
  /** Desde qué proporción se pinta como alerta (0.8 por defecto). */
  warnAt?: number
  height?: number
  /** Fuerza el color del relleno (p. ej. blanco sobre un degradado); si no, va por nivel. */
  color?: string
  trackColor?: string
  'aria-label'?: string
}

const levelColor = (theme: Theme, level: ProgressLevel) =>
  ({ healthy: theme.palette.success.main, warning: theme.palette.warning.main, exceeded: theme.palette.error.main })[level]

/** Barra gruesa y redondeada: verde sano, ámbar en alerta, rojo excedido. */
export default function ProgressBar({ used, total, warnAt, height = 10, color, trackColor, ...rest }: ProgressBarProps) {
  const { fill, level } = progressOf(used, total, warnAt)

  return (
    <LinearProgress
      variant="determinate"
      value={fill}
      aria-label={rest['aria-label']}
      sx={(theme) => ({
        height,
        ...(trackColor && { bgcolor: trackColor }),
        '& .MuiLinearProgress-bar': { bgcolor: color ?? levelColor(theme, level) },
      })}
    />
  )
}
