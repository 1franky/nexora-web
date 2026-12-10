import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ProgressBar from '../ui/ProgressBar'
import CategoryIconTile from '../ui/CategoryIconTile'
import { movementIcon } from '../ui/movementIcon'
import { formatMoney } from '../dataviz/format'
import type { Share } from './monthMetrics'

export interface ShareRow extends Share {
  label: string
  color: string
  /** Clave de la paleta de categorías de `color`, para que el cuadro del ícono sea del mismo color que la barra. */
  colorKey?: string
}

interface ShareListProps {
  rows: readonly ShareRow[]
  /** Tipo de movimiento para el ícono (las categorías no traen ícono propio). */
  iconType: string
}

/** Una fila por categoría: cuadro de ícono de su color, nombre, monto, barra y porcentaje. */
export default function ShareList({ rows, iconType }: ShareListProps) {
  return (
    <Stack sx={{ gap: 2 }}>
      {rows.map((row) => (
        <Stack key={row.key} direction="row" sx={{ gap: 1.75, alignItems: 'center' }}>
          <CategoryIconTile id={row.key || iconType} colorKey={row.colorKey} icon={movementIcon(iconType)} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1 }}>
              <Typography variant="body1" noWrap sx={{ fontWeight: 600 }}>
                {row.label}
              </Typography>
              <Typography variant="amount" sx={{ fontWeight: 700 }}>
                {formatMoney(row.amount)}
              </Typography>
            </Stack>
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, mt: 0.5 }}>
              <Box sx={{ flex: 1 }}>
                <ProgressBar used={row.percent} total={100} height={8} color={row.color} aria-label={`${row.label}: ${row.percent} %`} />
              </Box>
              <Typography variant="body2" sx={{ color: 'text.secondary', minWidth: 36, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                {row.percent}%
              </Typography>
            </Stack>
          </Box>
        </Stack>
      ))}
    </Stack>
  )
}
