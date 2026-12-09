import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { formatMoney } from '../dataviz/format'
import { donutArcs } from './donut'

export interface DonutSegment {
  key: string
  label: string
  amount: number
  color: string
}

interface SpendingDonutProps {
  segments: readonly DonutSegment[]
  total: number
  totalLabel: string
}

const SIZE = 200
const RADIUS = 78
const STROKE = 24
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
/** Separación entre segmentos, en unidades del trazo. */
const GAP = 3

/**
 * Dona del gasto por categoría con el total al centro. Cada segmento va del
 * color de su categoría (el mismo de su fila en la lista de abajo, que es
 * donde se leen nombres y cifras; la dona da la proporción de un vistazo).
 */
export default function SpendingDonut({ segments, total, totalLabel }: SpendingDonutProps) {
  const geometry = donutArcs(
    segments.map((segment) => segment.amount),
    CIRCUMFERENCE,
    GAP,
  )
  const arcs = segments.map((segment, index) => ({ ...segment, ...geometry[index] }))

  return (
    <Box sx={{ position: 'relative', width: SIZE, height: SIZE, mx: 'auto' }}>
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label={segments.map((segment) => `${segment.label}: ${formatMoney(segment.amount)}`).join(', ')}
      >
        <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
          {arcs.map((arc) => (
            <circle
              key={arc.key}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={arc.color}
              strokeWidth={STROKE}
              strokeDasharray={`${arc.dash} ${CIRCUMFERENCE}`}
              strokeDashoffset={-arc.offset}
            />
          ))}
        </g>
      </svg>
      <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeContent: 'center', textAlign: 'center' }} aria-hidden>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {totalLabel}
        </Typography>
        <Typography variant="amount" sx={{ fontWeight: 700, fontSize: '1.25rem' }}>
          {formatMoney(total)}
        </Typography>
      </Box>
    </Box>
  )
}
