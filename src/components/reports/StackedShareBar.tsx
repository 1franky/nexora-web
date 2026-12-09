import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { formatMoney } from '../dataviz/format'
import type { ShareRow } from './ShareList'

/** Barra apilada (proporción de cada parte) con leyenda: punto de color, nombre, porcentaje y monto. */
export default function StackedShareBar({ rows }: { rows: readonly ShareRow[] }) {
  return (
    <Box>
      <Stack direction="row" aria-hidden sx={{ height: 14, borderRadius: 999, overflow: 'hidden', gap: '2px', mb: 2 }}>
        {rows.map((row) => (
          <Box key={row.key} sx={{ flex: `${row.amount} 1 0`, minWidth: 4, bgcolor: row.color }} />
        ))}
      </Stack>
      <Stack sx={{ gap: 1.25 }}>
        {rows.map((row) => (
          <Stack key={row.key} direction="row" sx={{ alignItems: 'center', gap: 1.5 }}>
            <Box aria-hidden sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: row.color, flexShrink: 0 }} />
            <Typography variant="body1" noWrap sx={{ flex: 1, minWidth: 0 }}>
              {row.label}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
              {row.percent}%
            </Typography>
            <Typography variant="amount" sx={{ fontWeight: 700, minWidth: 96, textAlign: 'right' }}>
              {formatMoney(row.amount)}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  )
}
