import { useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import EditIcon from '@mui/icons-material/Edit'
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment'
import TaskAltIcon from '@mui/icons-material/TaskAlt'
import FlagIcon from '@mui/icons-material/Flag'
import type { SavingsContribution, SavingsGoal } from '../api/savingsGoalsApi'
import { getApiErrorMessage } from '../api/apiError'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { formatDateWithYear, formatMoney } from '../components/dataviz/format'
import AppCard from '../components/ui/AppCard'
import CircleIconButton from '../components/ui/CircleIconButton'
import HeroSummaryCard from '../components/ui/HeroSummaryCard'
import PageHeader from '../components/ui/PageHeader'
import PillButton from '../components/ui/PillButton'
import ProgressBar from '../components/ui/ProgressBar'
import StatTile from '../components/ui/StatTile'
import BoardGrid from '../components/savingsGoals/BoardGrid'
import CompletionDialog from '../components/savingsGoals/CompletionDialog'
import ContributeDialog from '../components/savingsGoals/ContributeDialog'
import EditGoalDialog from '../components/savingsGoals/EditGoalDialog'
import PeriodList from '../components/savingsGoals/PeriodList'
import RouletteCard from '../components/savingsGoals/RouletteCard'
import { useCancelSavingsGoal, useDeleteContribution, useSavingsGoal } from '../components/savingsGoals/useSavingsGoals'

interface ContributeTarget {
  periodId?: string | null
  cellId?: string | null
}

/** Detalle de una meta de ahorro (W15): avance, racha, tablero o ruleta, periodos y aportaciones. */
export default function SavingsGoalDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation('savingsGoals')
  const navigate = useNavigate()
  const { data: goal, isLoading, isError } = useSavingsGoal(id)

  const back = (
    <CircleIconButton aria-label={t('back')} onClick={() => navigate('/savings-goals')}>
      <ArrowBackIcon />
    </CircleIconButton>
  )

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }
  if (isError || !goal) {
    return (
      <Box>
        <PageHeader leading={back} title={t('title')} />
        <Alert severity="error">{t('notFound')}</Alert>
      </Box>
    )
  }
  // key: al cambiar de meta se reinician los diálogos abiertos.
  return <GoalDetail key={goal.id} goal={goal} back={back} />
}

function GoalDetail({ goal, back }: { goal: SavingsGoal; back: ReactNode }) {
  const { t } = useTranslation('savingsGoals')
  const [contributeTarget, setContributeTarget] = useState<ContributeTarget | null>(null)
  const [editing, setEditing] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<SavingsContribution | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [celebrating, setCelebrating] = useState(false)

  const cancelMutation = useCancelSavingsGoal(goal.id, {
    onSuccess: () => setCancelling(false),
    onError: (err) => setCancelError(getApiErrorMessage(err, t('common:errors.generic'))),
  })
  const deleteMutation = useDeleteContribution(goal.id, {
    onSuccess: () => setDeleting(null),
    onError: (err) => setDeleteError(getApiErrorMessage(err, t('common:errors.generic'))),
  })

  const money = (value: number) => formatMoney(value, goal.currency)
  const active = goal.status === 'ACTIVE'
  const next = active ? goal.nextPeriod : null

  const nextAmount = () => {
    if (!next) return null
    if (next.amount !== null) return money(next.amount)
    return goal.strategy === 'ROULETTE' ? t('detail.nextAmountUnknownRoulette') : t('detail.nextAmountUnknownBoard')
  }

  return (
    <Box>
      <PageHeader
        leading={back}
        title={goal.name}
        overline={`${t(`strategies.${goal.strategy}`)} · ${
          goal.frequency === 'MONTHLY' ? t('frequencyLabel.MONTHLY', { day: goal.dayOfMonth }) : t('frequencies.SEMIMONTHLY')
        }`}
        actions={
          goal.status !== 'CANCELLED' && (
            <>
              <Tooltip title={t('detail.edit')}>
                <span>
                  <CircleIconButton aria-label={t('detail.edit')} onClick={() => setEditing(true)}>
                    <EditIcon />
                  </CircleIconButton>
                </span>
              </Tooltip>
              <Tooltip title={t('detail.cancelGoal')}>
                <span>
                  <CircleIconButton aria-label={t('detail.cancelGoal')} danger onClick={() => setCancelling(true)}>
                    <CancelOutlinedIcon />
                  </CircleIconButton>
                </span>
              </Tooltip>
            </>
          )
        }
      />

      <Stack spacing={2.5}>
        {goal.status === 'COMPLETED' && <Alert severity="success">{t('detail.completedBanner', { amount: money(goal.contributedAmount) })}</Alert>}
        {goal.status === 'CANCELLED' && <Alert severity="info">{t('detail.cancelledBanner')}</Alert>}

        <HeroSummaryCard
          label={t('detail.contributed')}
          amount={money(goal.contributedAmount)}
          caption={
            <Box component="span" sx={{ display: 'block' }}>
              <Box component="span" sx={{ display: 'block', mb: 1.5 }}>
                {`${t('card.progress', { contributed: money(goal.contributedAmount), target: money(goal.targetAmount) })} · ${Math.round(goal.percent)} %`}
              </Box>
              <ProgressBar
                used={goal.contributedAmount}
                total={goal.targetAmount}
                color="#FFFFFF"
                trackColor="rgba(255,255,255,0.25)"
                aria-label={t('card.progress', { contributed: money(goal.contributedAmount), target: money(goal.targetAmount) })}
              />
            </Box>
          }
          stats={[
            { label: t('detail.target'), value: money(goal.targetAmount) },
            { label: t('detail.remaining'), value: money(goal.remainingAmount) },
          ]}
        />

        <Box sx={{ display: 'grid', gap: { xs: 1, sm: 2 }, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
          <Tooltip title={t('detail.streakHint')}>
            <Box>
              <StatTile
                icon={<LocalFireDepartmentIcon />}
                label={t('detail.streak')}
                value={String(goal.streak)}
                caption={t('detail.streakValue', { count: goal.streak })}
              />
            </Box>
          </Tooltip>
          <StatTile
            icon={<TaskAltIcon />}
            label={t('detail.periods')}
            value={`${goal.paidPeriodCount}/${goal.periodCount}`}
            caption={t('detail.paidCount', { paid: goal.paidPeriodCount, total: goal.periodCount })}
          />
          <StatTile
            icon={<FlagIcon />}
            label={t('wizard.endDate')}
            value={formatDateWithYear(goal.endDate)}
            caption={t('detail.account', { account: goal.accountName })}
          />
        </Box>

        {active && goal.strategy !== 'ROULETTE' && (
          <AppCard title={t('detail.nextTitle')}>
            {next ? (
              <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
                <Box>
                  <Typography variant="h6" component="p" sx={{ fontWeight: 700 }}>
                    {nextAmount()}
                  </Typography>
                  <Typography variant="body2" sx={{ color: next.overdue ? 'error.main' : 'text.secondary' }}>
                    {t(next.overdue ? 'card.nextOverdue' : 'card.next', { date: formatDateWithYear(next.dueDate) })}
                  </Typography>
                </Box>
                <PillButton onClick={() => setContributeTarget({ periodId: next.id })}>{t('detail.contribute')}</PillButton>
              </Stack>
            ) : (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {t('detail.noNext')}
              </Typography>
            )}
          </AppCard>
        )}

        {goal.strategy === 'ROULETTE' && (active || goal.cells.some((cell) => cell.amount !== null)) && (
          <RouletteCard goal={goal} onContribute={(periodId) => setContributeTarget({ periodId })} />
        )}

        {goal.strategy === 'BOARD' && (
          <AppCard title={t('detail.board')}>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
              {t('detail.boardHint')}
            </Typography>
            <BoardGrid
              cells={goal.cells}
              currency={goal.currency}
              onSelect={next ? (cell) => setContributeTarget({ periodId: next.id, cellId: cell.id }) : undefined}
            />
          </AppCard>
        )}

        <Box>
          <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
            {t('detail.periods')}
          </Typography>
          <PeriodList
            goal={goal}
            onContribute={(period) => setContributeTarget({ periodId: period.id })}
            onDeleteContribution={(contribution) => {
              setDeleteError(null)
              setDeleting(contribution)
            }}
          />
        </Box>
      </Stack>

      {contributeTarget && (
        <ContributeDialog
          goal={goal}
          initialPeriodId={contributeTarget.periodId}
          initialCellId={contributeTarget.cellId}
          onClose={() => setContributeTarget(null)}
          onContributed={(updated) => {
            if (updated.status === 'COMPLETED' && goal.status !== 'COMPLETED') setCelebrating(true)
          }}
        />
      )}
      {editing && <EditGoalDialog goal={goal} onClose={() => setEditing(false)} />}
      {celebrating && <CompletionDialog goal={goal} onClose={() => setCelebrating(false)} />}

      <ConfirmDialog
        open={cancelling}
        title={t('cancelDialog.title')}
        description={t('cancelDialog.description', { name: goal.name })}
        confirmLabel={t('cancelDialog.confirm')}
        error={cancelError}
        loading={cancelMutation.isPending}
        onCancel={() => {
          setCancelling(false)
          setCancelError(null)
        }}
        onConfirm={() => cancelMutation.mutate()}
      />
      <ConfirmDialog
        open={deleting !== null}
        title={t('deleteContributionDialog.title')}
        description={
          deleting
            ? t('deleteContributionDialog.description', { amount: money(deleting.amount), date: formatDateWithYear(deleting.date) })
            : ''
        }
        confirmLabel={t('deleteContributionDialog.confirm')}
        error={deleteError}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
      />
    </Box>
  )
}
