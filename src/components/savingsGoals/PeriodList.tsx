import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import type { SavingsContribution, SavingsGoal, SavingsPeriod } from '../../api/savingsGoalsApi'
import { formatDateWithYear, formatMoney } from '../dataviz/format'
import CircleIconButton from '../ui/CircleIconButton'
import PillButton from '../ui/PillButton'
import { periodDisplayStatus, type PeriodDisplayStatus } from './savingsPlan'

const STATUS_COLORS: Record<PeriodDisplayStatus, 'default' | 'error' | 'success' | 'info'> = {
  PENDING: 'default',
  OVERDUE: 'error',
  PAID: 'success',
  COVERED: 'info',
}

interface PeriodListProps {
  goal: SavingsGoal
  onContribute: (period: SavingsPeriod) => void
  onDeleteContribution: (contribution: SavingsContribution) => void
}

/** Lista de periodos: fecha, monto que toca, estado y, si está pagado, la aportación con su botón de borrar. */
export default function PeriodList({ goal, onContribute, onDeleteContribution }: PeriodListProps) {
  const { t } = useTranslation('savingsGoals')
  const active = goal.status === 'ACTIVE'
  const editable = goal.status !== 'CANCELLED'

  const amountText = (period: SavingsPeriod) => {
    if (period.amount !== null) return formatMoney(period.amount, goal.currency)
    if (period.status !== 'PENDING') return '—'
    return goal.strategy === 'ROULETTE' ? t('detail.surprise') : t('detail.toChoose')
  }

  return (
    <Card>
      <Stack divider={<Divider flexItem />}>
        {goal.periods.map((period) => {
          const status = periodDisplayStatus(period)
          // En la ruleta se aporta después de girar (desde la tarjeta de la ruleta).
          const canContribute = active && period.status === 'PENDING' && (goal.strategy !== 'ROULETTE' || period.cellId !== null)
          return (
            <Box key={period.id} sx={{ px: { xs: 2, sm: 2.5 }, py: 1.5, opacity: status === 'COVERED' ? 0.7 : 1 }}>
              <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', minWidth: 32 }}>
                  {t('detail.periodNumber', { number: period.number })}
                </Typography>
                <Box sx={{ flex: 1, minWidth: 120 }}>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {formatDateWithYear(period.dueDate)}
                  </Typography>
                </Box>
                <Typography variant="amount" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {amountText(period)}
                </Typography>
                <Tooltip title={status === 'COVERED' ? t('periodStatusHints.COVERED') : ''}>
                  <Chip
                    size="small"
                    color={STATUS_COLORS[status]}
                    variant={status === 'PENDING' ? 'outlined' : 'filled'}
                    label={t(`periodStatuses.${status}`)}
                  />
                </Tooltip>
                {canContribute && (
                  <PillButton tone="tonal" size="small" onClick={() => onContribute(period)}>
                    {t('detail.contribute')}
                  </PillButton>
                )}
              </Stack>
              {period.contributions.map((contribution) => (
                <Stack key={contribution.id} direction="row" sx={{ alignItems: 'center', gap: 1, mt: 0.5, pl: { xs: 0, sm: 5.5 } }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary', flex: 1 }}>
                    {t('detail.paidOn', { amount: formatMoney(contribution.amount, goal.currency), date: formatDateWithYear(contribution.date) })}
                  </Typography>
                  {editable && (
                    <Tooltip title={t('detail.deleteContribution')}>
                      <span>
                        <CircleIconButton
                          tone="muted"
                          size={32}
                          danger
                          aria-label={t('detail.deleteContribution')}
                          onClick={() => onDeleteContribution(contribution)}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </CircleIconButton>
                      </span>
                    </Tooltip>
                  )}
                </Stack>
              ))}
            </Box>
          )
        })}
      </Stack>
    </Card>
  )
}
