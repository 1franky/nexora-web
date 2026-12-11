import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { SavingsGoal } from '../../api/savingsGoalsApi'
import { formatDateWithYear, formatMoney } from '../dataviz/format'
import AppCard from '../ui/AppCard'
import CategoryIconTile from '../ui/CategoryIconTile'
import ProgressBar from '../ui/ProgressBar'
import { strategyIcon } from './strategyIcon'

/** Una meta en la lista: plan, avance y la siguiente aportación. Abre el detalle. */
export default function SavingsGoalCard({ goal }: { goal: SavingsGoal }) {
  const { t } = useTranslation('savingsGoals')
  const navigate = useNavigate()
  const next = goal.status === 'ACTIVE' ? goal.nextPeriod : null

  return (
    <AppCard onClick={() => navigate(`/savings-goals/${goal.id}`)} sx={{ opacity: goal.status === 'CANCELLED' ? 0.6 : 1 }}>
      <Stack direction="row" sx={{ gap: 1.5, alignItems: 'flex-start' }}>
        <CategoryIconTile id={goal.id} icon={strategyIcon(goal.strategy)} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 1.5 }}>
            <Typography variant="subtitle1" component="h3" noWrap>
              {goal.name}
            </Typography>
            <Typography variant="amount" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
              {`${Math.round(goal.percent)} %`}
            </Typography>
          </Stack>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {`${t(`strategies.${goal.strategy}`)} · ${t(`frequencies.${goal.frequency}`)} · ${goal.accountName}`}
          </Typography>
        </Box>
      </Stack>
      <Box sx={{ mt: 1.5 }}>
        <ProgressBar
          used={goal.contributedAmount}
          total={goal.targetAmount}
          color={goal.status === 'COMPLETED' ? 'success.main' : 'primary.main'}
          aria-label={t('card.progress', {
            contributed: formatMoney(goal.contributedAmount, goal.currency),
            target: formatMoney(goal.targetAmount, goal.currency),
          })}
        />
      </Box>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1, mt: 1, flexWrap: 'wrap' }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('card.progress', {
            contributed: formatMoney(goal.contributedAmount, goal.currency),
            target: formatMoney(goal.targetAmount, goal.currency),
          })}
        </Typography>
        {goal.status !== 'ACTIVE' ? (
          <Chip size="small" color={goal.status === 'COMPLETED' ? 'success' : 'default'} label={t(`statuses.${goal.status}`)} />
        ) : next ? (
          <Typography variant="body2" sx={{ color: next.overdue ? 'error.main' : 'text.secondary', fontWeight: next.overdue ? 600 : 400 }}>
            {t(next.overdue ? 'card.nextOverdue' : 'card.next', { date: formatDateWithYear(next.dueDate) })}
          </Typography>
        ) : (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('card.until', { date: formatDateWithYear(goal.endDate) })}
          </Typography>
        )}
      </Stack>
    </AppCard>
  )
}
