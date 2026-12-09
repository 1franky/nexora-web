import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

export type AmountTone = 'default' | 'income' | 'expense'

interface MovementRowProps {
  /** Normalmente un CategoryIconTile. */
  icon: ReactNode
  title: string
  /** Insignia junto al título (p. ej. «Programado»). */
  badge?: ReactNode
  /** Usa movementSubtitle() para el formato `fecha · hora · método`. */
  subtitle?: string
  /** Monto ya formateado, con signo si aplica. */
  amount: string
  amountTone?: AmountTone
  /** Debajo del monto (p. ej. una acción pequeña). */
  trailing?: ReactNode
  onClick?: () => void
}

const amountColor: Record<AmountTone, string> = { default: 'text.primary', income: 'success.main', expense: 'error.main' }

/** Fila de movimiento: cuadro de ícono · título + insignia · subtítulo · monto a la derecha. */
export default function MovementRow({ icon, title, badge, subtitle, amount, amountTone = 'default', trailing, onClick }: MovementRowProps) {
  const row = (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1.75, py: 1.25, width: '100%', textAlign: 'left' }}>
      {icon}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1, minWidth: 0 }}>
          <Typography variant="body1" noWrap sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          {badge}
        </Stack>
        {subtitle && (
          <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      <Stack sx={{ alignItems: 'flex-end', gap: 0.5 }}>
        <Typography variant="amount" sx={{ color: amountColor[amountTone] }}>
          {amount}
        </Typography>
        {trailing}
      </Stack>
    </Stack>
  )

  return onClick ? (
    <ButtonBase onClick={onClick} sx={{ width: '100%', borderRadius: 1, px: 1, mx: -1 }}>
      {row}
    </ButtonBase>
  ) : (
    row
  )
}
