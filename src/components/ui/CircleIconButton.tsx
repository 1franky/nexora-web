import type { ReactNode } from 'react'
import IconButton from '@mui/material/IconButton'
import type { Theme } from '@mui/material/styles'

export type CircleIconButtonTone = 'surface' | 'muted' | 'primary'

interface CircleIconButtonProps {
  children: ReactNode
  /** Obligatorio: el botón solo tiene ícono. */
  'aria-label': string
  onClick?: () => void
  tone?: CircleIconButtonTone
  /** Ícono en rojo (borrar). */
  danger?: boolean
  size?: number
  disabled?: boolean
}

function toneStyle(theme: Theme, tone: CircleIconButtonTone) {
  const t = theme.palette.nexora
  if (tone === 'primary') return { bgcolor: t.primary, color: t.onPrimary, '&:hover': { bgcolor: t.primary, filter: 'brightness(1.08)' } }
  const bgcolor = tone === 'muted' ? t.surfaceMuted : t.surface
  return { bgcolor, color: t.textPrimary, boxShadow: tone === 'surface' ? t.elevation : 'none', '&:hover': { bgcolor, filter: 'brightness(0.97)' } }
}

/** Botón de ícono circular de las cabeceras (blanco, gris o violeta). */
export default function CircleIconButton({ children, tone = 'surface', danger = false, size = 44, ...rest }: CircleIconButtonProps) {
  return (
    <IconButton
      {...rest}
      sx={(theme) => ({
        width: size,
        height: size,
        ...toneStyle(theme, tone),
        ...(danger && { color: theme.palette.error.main }),
      })}
    >
      {children}
    </IconButton>
  )
}
