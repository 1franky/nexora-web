import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import SavingsIcon from '@mui/icons-material/Savings'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import PillButton from '../components/ui/PillButton'
import ResponsiveLabel from '../components/ui/ResponsiveLabel'
import NewGoalWizard from '../components/savingsGoals/NewGoalWizard'
import SavingsGoalCard from '../components/savingsGoals/SavingsGoalCard'
import { hasActiveGoal } from '../components/savingsGoals/savingsPlan'
import { useSavingsGoals } from '../components/savingsGoals/useSavingsGoals'

/** Metas de ahorro (W15, plan-metas-ahorro.md). Sin metas activas, el asistente se abre solo. */
export default function SavingsGoalsPage() {
  const { t } = useTranslation('savingsGoals')
  const { data: goals, isLoading, isError } = useSavingsGoals()
  const [requestedOpen, setRequestedOpen] = useState(false)
  // Se abre solo una vez por visita: si el usuario lo cierra, no vuelve a aparecer hasta que lo pida.
  const [autoDismissed, setAutoDismissed] = useState(false)
  const wizardOpen = requestedOpen || (goals !== undefined && !hasActiveGoal(goals) && !autoDismissed)

  const closeWizard = () => {
    setRequestedOpen(false)
    setAutoDismissed(true)
  }

  const open = goals?.filter((goal) => goal.status === 'ACTIVE') ?? []
  const closed = goals?.filter((goal) => goal.status !== 'ACTIVE') ?? []
  const newGoalButton = (
    <PillButton startIcon={<AddIcon />} onClick={() => setRequestedOpen(true)} aria-label={t('newGoal')}>
      <ResponsiveLabel full={t('newGoal')} short={t('newGoalShort')} />
    </PillButton>
  )

  return (
    <Box>
      <PageHeader title={t('title')} subtitle={t('subtitle')} actions={newGoalButton} />

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {isError && <Alert severity="error">{t('loadError')}</Alert>}

      {goals && goals.length === 0 && (
        <EmptyState icon={<SavingsIcon />} title={t('empty')} description={t('emptyDescription')} action={newGoalButton} />
      )}

      {open.length > 0 && (
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          {open.map((goal) => (
            <SavingsGoalCard key={goal.id} goal={goal} />
          ))}
        </Box>
      )}

      {closed.length > 0 && (
        <Stack spacing={1.5} sx={{ mt: open.length > 0 ? 4 : 0 }}>
          <Typography variant="h6" component="h2">
            {t('closedSection')}
          </Typography>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            {closed.map((goal) => (
              <SavingsGoalCard key={goal.id} goal={goal} />
            ))}
          </Box>
        </Stack>
      )}

      {wizardOpen && <NewGoalWizard open onClose={closeWizard} />}
    </Box>
  )
}
