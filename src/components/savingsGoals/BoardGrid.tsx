import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import type { SavingsCell } from '../../api/savingsGoalsApi'
import { formatMoney } from '../dataviz/format'
import { radii } from '../../theme/tokens'

interface BoardGridProps {
  cells: readonly SavingsCell[]
  currency: string
  /** Casilla marcada (al elegir cuál tachar en el diálogo de aportar). */
  selectedId?: string | null
  /** Sin onSelect el tablero es solo de lectura. */
  onSelect?: (cell: SavingsCell) => void
  dense?: boolean
}

/**
 * Tablero de casillas (BOARD): cada casilla es un monto; las ya aportadas se
 * ven tachadas. Solo las pendientes se pueden elegir.
 */
export default function BoardGrid({ cells, currency, selectedId, onSelect, dense = false }: BoardGridProps) {
  const { t } = useTranslation('savingsGoals')
  return (
    <Box
      role={onSelect ? 'radiogroup' : 'list'}
      aria-label={t('detail.board')}
      sx={{ display: 'grid', gap: 1, gridTemplateColumns: `repeat(auto-fill, minmax(${dense ? 76 : 92}px, 1fr))` }}
    >
      {[...cells]
        .sort((a, b) => a.position - b.position)
        .map((cell) => {
          const done = cell.status !== 'PENDING'
          const selectable = Boolean(onSelect) && !done
          const selected = cell.id === selectedId
          const amount = cell.amount === null ? '?' : formatMoney(cell.amount, currency)
          const label = done ? `${amount}, ${t(`periodStatuses.${cell.status}`)}` : amount
          return (
            <ButtonBase
              key={cell.id}
              role={onSelect ? 'radio' : 'listitem'}
              aria-checked={onSelect ? selected : undefined}
              aria-label={label}
              disabled={!selectable}
              onClick={selectable ? () => onSelect?.(cell) : undefined}
              sx={(theme) => ({
                position: 'relative',
                py: dense ? 1 : 1.5,
                px: 0.5,
                borderRadius: `${radii.iconTile - 4}px`,
                border: `1px solid ${selected ? theme.palette.primary.main : theme.palette.nexora.outline}`,
                outline: selected ? `1px solid ${theme.palette.primary.main}` : 'none',
                bgcolor: selected
                  ? theme.palette.nexora.primarySoft
                  : done
                    ? theme.palette.nexora.surfaceMuted
                    : theme.palette.nexora.surface,
                color: done ? theme.palette.text.secondary : theme.palette.text.primary,
                cursor: selectable ? 'pointer' : 'default',
                '&:hover': selectable ? { bgcolor: alpha(theme.palette.primary.main, 0.08) } : undefined,
                '&.Mui-disabled': { color: done ? theme.palette.text.secondary : theme.palette.text.primary },
              })}
            >
              <Typography
                variant="amount"
                sx={{
                  fontWeight: 700,
                  fontSize: dense ? '0.8125rem' : '0.9375rem',
                  textDecoration: done ? 'line-through' : 'none',
                  textDecorationThickness: 2,
                  textDecorationColor: (theme) => theme.palette.success.main,
                }}
              >
                {amount}
              </Typography>
            </ButtonBase>
          )
        })}
    </Box>
  )
}
