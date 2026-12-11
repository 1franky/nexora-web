import { useState, type FormEvent } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import InputAdornment from '@mui/material/InputAdornment'
import Link from '@mui/material/Link'
import MenuItem from '@mui/material/MenuItem'
import Slider from '@mui/material/Slider'
import Stack from '@mui/material/Stack'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Stepper from '@mui/material/Stepper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import { listAccounts } from '../../api/accountsApi'
import { getApiErrorMessage } from '../../api/apiError'
import type { SavingsFrequency, SavingsPlanOption, SavingsPlanPreviewRequest, SavingsStrategy } from '../../api/savingsGoalsApi'
import { formatDateWithYear, formatMoney } from '../dataviz/format'
import { todayIso } from '../scheduledCharges/schedule'
import SegmentedControl from '../ui/SegmentedControl'
import MiniBars from './MiniBars'
import {
  annualTerm,
  clampLadderStep,
  goalAccounts,
  proposedStartDate,
  proposedYear,
  semesterTerm,
  suggestedGoalName,
  yearOptions,
  type Term,
  type TermKind,
} from './savingsPlan'
import { strategyIcon } from './strategyIcon'
import { useCreateSavingsGoal, useSavingsPlanPreview } from './useSavingsGoals'

const STEP_KEYS = ['amount', 'account', 'plan', 'confirm'] as const

interface NewGoalWizardProps {
  open: boolean
  onClose: () => void
}

/**
 * Asistente de nueva meta (W15): monto y plazo → cuenta y frecuencia →
 * comparar los seis planes → nombre y confirmar. Se monta solo mientras está
 * abierto, así cada apertura empieza de cero.
 */
export default function NewGoalWizard({ open, onClose }: NewGoalWizardProps) {
  const { t } = useTranslation('savingsGoals')
  const theme = useTheme()
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const navigate = useNavigate()
  const [today] = useState(todayIso)

  const [step, setStep] = useState(0)
  const [targetAmount, setTargetAmount] = useState('')
  const [termKind, setTermKind] = useState<TermKind>('ANNUAL')
  const [year, setYear] = useState(() => proposedYear(today))
  const [semesterStart, setSemesterStart] = useState(() => proposedStartDate(today))
  const [customStart, setCustomStart] = useState(() => proposedStartDate(today))
  const [customEnd, setCustomEnd] = useState(() => annualTerm(proposedYear(today), today).endDate)
  const [accountId, setAccountId] = useState('')
  const [frequency, setFrequency] = useState<SavingsFrequency>('SEMIMONTHLY')
  const [dayOfMonth, setDayOfMonth] = useState('1')
  /** null = el que sugiera el backend. */
  const [ladderStep, setLadderStep] = useState<number | null>(null)
  const [sliderStep, setSliderStep] = useState<number | null>(null)
  /** Se fija con la primera vista previa para que la escalera sorpresa no cambie de orden al mover el incremento. */
  const [seed, setSeed] = useState<number | null>(null)
  const [strategy, setStrategy] = useState<SavingsStrategy | null>(null)
  const [name, setName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { data: accounts, isLoading: accountsLoading } = useQuery({ queryKey: ['accounts'], queryFn: listAccounts, enabled: open })
  const savingsAccounts = goalAccounts(accounts ?? [])
  const account = savingsAccounts.find((candidate) => candidate.id === accountId)

  const term: Term =
    termKind === 'ANNUAL' ? annualTerm(year, today) : termKind === 'SEMESTER' ? semesterTerm(semesterStart) : { startDate: customStart, endDate: customEnd }
  const parsedTarget = Number(targetAmount)
  const day = Number(dayOfMonth)
  const amountValid = Number.isInteger(parsedTarget) && parsedTarget > 0
  const termValid = term.startDate !== '' && term.endDate !== '' && term.endDate >= term.startDate
  const frequencyValid = frequency === 'SEMIMONTHLY' || (Number.isInteger(day) && day >= 1 && day <= 31)

  const previewRequest: SavingsPlanPreviewRequest | null =
    step >= 2 && amountValid && termValid && frequencyValid
      ? {
          targetAmount: parsedTarget,
          frequency,
          dayOfMonth: frequency === 'MONTHLY' ? day : undefined,
          startDate: term.startDate,
          endDate: term.endDate,
          ladderStep: ladderStep ?? undefined,
          seed: seed ?? undefined,
        }
      : null
  const preview = useSavingsPlanPreview(previewRequest)
  const plans = preview.data?.plans ?? []
  const selectedPlan = plans.find((plan) => plan.strategy === strategy)
  const goalName = name ?? suggestedGoalName(term, (key, params) => t(key, params))

  /** Cambiar monto, plazo o frecuencia cambia el máximo de la escalera: vuelve al incremento sugerido. */
  const resetPlan = () => {
    setLadderStep(null)
    setSliderStep(null)
  }

  const create = useCreateSavingsGoal({
    onSuccess: (goal) => {
      onClose()
      navigate(`/savings-goals/${goal.id}`)
    },
    onError: (err) => setError(getApiErrorMessage(err, t('common:errors.generic'))),
  })

  const canAdvance = [
    amountValid && termValid,
    accountId !== '' && frequencyValid,
    !preview.isError && !preview.isPlaceholderData && selectedPlan !== undefined,
    goalName.trim() !== '',
  ][step]

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!canAdvance) return
    setError(null)
    if (step < STEP_KEYS.length - 1) {
      setStep(step + 1)
      return
    }
    if (!preview.data || !strategy) return
    create.mutate({
      name: goalName.trim(),
      accountId,
      strategy,
      targetAmount: parsedTarget,
      frequency,
      dayOfMonth: frequency === 'MONTHLY' ? day : undefined,
      startDate: term.startDate,
      endDate: term.endDate,
      // Lo que se vio en la vista previa: el incremento y, para la escalera sorpresa, el mismo orden.
      ladderStep: strategy === 'FIXED' ? undefined : preview.data.ladderStep,
      seed: strategy === 'LADDER_SHUFFLED' ? preview.data.seed : undefined,
    })
  }

  const commitLadderStep = (value: number) => {
    const shown = preview.data
    if (!shown) return
    setSeed((current) => current ?? shown.seed)
    setLadderStep(clampLadderStep(value, shown.maxLadderStep))
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" fullScreen={fullScreen}>
      <DialogTitle>{t('wizard.title')}</DialogTitle>
      <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: 'contents' }}>
        <DialogContent>
          <Stepper activeStep={step} alternativeLabel sx={{ mb: 3, display: { xs: 'none', sm: 'flex' } }}>
            {STEP_KEYS.map((key) => (
              <Step key={key}>
                <StepLabel>{t(`wizard.steps.${key}`)}</StepLabel>
              </Step>
            ))}
          </Stepper>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, display: { xs: 'block', sm: 'none' } }}>
            {`${step + 1}/${STEP_KEYS.length} · ${t(`wizard.steps.${STEP_KEYS[step]}`)}`}
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {step === 0 && (
            <Stack spacing={2.5}>
              <Typography variant="h5" component="p">
                {termKind === 'ANNUAL' ? t('wizard.questionYear', { year }) : t('wizard.question')}
              </Typography>
              <TextField
                label={t('wizard.targetAmount')}
                type="number"
                value={targetAmount}
                onChange={(event) => {
                  setTargetAmount(event.target.value)
                  resetPlan()
                }}
                helperText={t('wizard.targetAmountHint')}
                required
                fullWidth
                autoFocus
                slotProps={{
                  htmlInput: { min: 1, step: 1, inputMode: 'numeric' },
                  input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
                }}
              />
              <Box>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                  {t('wizard.term')}
                </Typography>
                <SegmentedControl
                  aria-label={t('wizard.term')}
                  value={termKind}
                  onChange={(value) => {
                    setTermKind(value)
                    resetPlan()
                  }}
                  options={(['ANNUAL', 'SEMESTER', 'CUSTOM'] as const).map((value) => ({ value, label: t(`wizard.terms.${value}`) }))}
                />
              </Box>
              {termKind === 'ANNUAL' && (
                <TextField
                  select
                  label={t('wizard.year')}
                  value={year}
                  onChange={(event) => {
                    setYear(Number(event.target.value))
                    resetPlan()
                  }}
                  fullWidth
                >
                  {yearOptions(today).map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              )}
              {termKind === 'SEMESTER' && (
                <TextField
                  label={t('wizard.startDate')}
                  type="date"
                  value={semesterStart}
                  onChange={(event) => {
                    setSemesterStart(event.target.value)
                    resetPlan()
                  }}
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              )}
              {termKind === 'CUSTOM' && (
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    label={t('wizard.startDate')}
                    type="date"
                    value={customStart}
                    onChange={(event) => {
                      setCustomStart(event.target.value)
                      resetPlan()
                    }}
                    fullWidth
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                  <TextField
                    label={t('wizard.endDate')}
                    type="date"
                    value={customEnd}
                    onChange={(event) => {
                      setCustomEnd(event.target.value)
                      resetPlan()
                    }}
                    error={!termValid}
                    helperText={!termValid ? t('wizard.endBeforeStart') : undefined}
                    fullWidth
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                </Stack>
              )}
              {termValid && (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {t('wizard.termRange', { start: formatDateWithYear(term.startDate), end: formatDateWithYear(term.endDate) })}
                </Typography>
              )}
            </Stack>
          )}

          {step === 1 && (
            <Stack spacing={2.5}>
              {accountsLoading ? (
                <CircularProgress size={28} sx={{ alignSelf: 'center' }} />
              ) : savingsAccounts.length === 0 ? (
                <Alert
                  severity="warning"
                  action={
                    <Link component={RouterLink} to="/accounts" onClick={onClose} sx={{ fontWeight: 600, alignSelf: 'center', mr: 1 }}>
                      {t('wizard.createAccountLink')}
                    </Link>
                  }
                >
                  {t('wizard.noSavingsAccounts')}
                </Alert>
              ) : (
                <TextField
                  select
                  label={t('wizard.account')}
                  value={accountId}
                  onChange={(event) => setAccountId(event.target.value)}
                  helperText={t('wizard.accountHint')}
                  required
                  fullWidth
                  autoFocus
                >
                  {savingsAccounts.map((option) => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.name} ({option.currency})
                    </MenuItem>
                  ))}
                </TextField>
              )}
              <Box>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                  {t('wizard.frequency')}
                </Typography>
                <SegmentedControl
                  aria-label={t('wizard.frequency')}
                  value={frequency}
                  onChange={(value) => {
                    setFrequency(value)
                    resetPlan()
                  }}
                  options={(['SEMIMONTHLY', 'MONTHLY'] as const).map((value) => ({ value, label: t(`frequencies.${value}`) }))}
                />
              </Box>
              {frequency === 'MONTHLY' ? (
                <TextField
                  label={t('wizard.dayOfMonth')}
                  type="number"
                  value={dayOfMonth}
                  onChange={(event) => {
                    setDayOfMonth(event.target.value)
                    resetPlan()
                  }}
                  error={!frequencyValid}
                  helperText={t('wizard.dayOfMonthHint')}
                  fullWidth
                  slotProps={{ htmlInput: { min: 1, max: 31, step: 1 } }}
                />
              ) : (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {t('frequencyLabel.SEMIMONTHLY')}
                </Typography>
              )}
            </Stack>
          )}

          {step === 2 && (
            <Stack spacing={2.5}>
              {preview.isError && <Alert severity="error">{getApiErrorMessage(preview.error, t('wizard.previewError'))}</Alert>}
              {preview.isLoading && <CircularProgress size={28} sx={{ alignSelf: 'center' }} />}
              {preview.data && (
                <>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {t('wizard.periodCount', { count: preview.data.periodCount })} ·{' '}
                    {t('wizard.termRange', { start: formatDateWithYear(term.startDate), end: formatDateWithYear(term.endDate) })}
                  </Typography>
                  <LadderStepControl
                    value={sliderStep ?? preview.data.ladderStep}
                    max={preview.data.maxLadderStep}
                    currency={account?.currency}
                    onChange={setSliderStep}
                    onCommit={commitLadderStep}
                  />
                  <Box
                    role="radiogroup"
                    aria-label={t('wizard.steps.plan')}
                    sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, opacity: preview.isFetching ? 0.6 : 1 }}
                  >
                    {plans.map((plan) => (
                      <PlanCard
                        key={plan.strategy}
                        plan={plan}
                        currency={account?.currency}
                        selected={plan.strategy === strategy}
                        onSelect={() => setStrategy(plan.strategy)}
                      />
                    ))}
                  </Box>
                </>
              )}
            </Stack>
          )}

          {step === 3 && strategy && (
            <Stack spacing={2.5}>
              <TextField
                label={t('wizard.name')}
                value={goalName}
                onChange={(event) => setName(event.target.value)}
                required
                fullWidth
                autoFocus
                slotProps={{ htmlInput: { maxLength: 120 } }}
              />
              <Alert severity="info" icon={strategyIcon(strategy)}>
                {t('wizard.summary', {
                  amount: formatMoney(parsedTarget, account?.currency),
                  count: preview.data?.periodCount ?? 0,
                  account: account?.name ?? '',
                  start: formatDateWithYear(term.startDate),
                  end: formatDateWithYear(term.endDate),
                })}{' '}
                {t('wizard.summaryPlan', { plan: t(`strategies.${strategy}`) })}
              </Alert>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>{t('common:actions.cancel')}</Button>
          <Box sx={{ flex: 1 }} />
          {step > 0 && <Button onClick={() => setStep(step - 1)}>{t('wizard.back')}</Button>}
          <Button type="submit" variant="contained" disabled={!canAdvance} loading={create.isPending}>
            {step === STEP_KEYS.length - 1 ? t('wizard.create') : t('wizard.next')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

interface LadderStepControlProps {
  value: number
  max: number
  currency?: string
  onChange: (value: number) => void
  onCommit: (value: number) => void
}

/** Incremento de las escaleras: el slider solo pide otra vista previa al soltarlo. */
function LadderStepControl({ value, max, currency, onChange, onCommit }: LadderStepControlProps) {
  const { t } = useTranslation('savingsGoals')
  if (max < 1) {
    return <Alert severity="info">{t('wizard.ladderStepDisabled')}</Alert>
  }
  const label = `${t('wizard.ladderStep')}: ${formatMoney(value, currency)}`
  return (
    <Box>
      <Typography variant="subtitle2" component="p" id="ladder-step-label">
        {label}
      </Typography>
      <Slider
        value={Math.min(value, max)}
        min={0}
        max={max}
        step={1}
        onChange={(_event, next) => onChange(next as number)}
        onChangeCommitted={(_event, next) => onCommit(next as number)}
        aria-labelledby="ladder-step-label"
        getAriaValueText={(next) => formatMoney(next, currency)}
        sx={{ mx: 1, width: 'calc(100% - 16px)' }}
      />
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {t('wizard.ladderStepHint', { max: formatMoney(max, currency) })}
      </Typography>
    </Box>
  )
}

interface PlanCardProps {
  plan: SavingsPlanOption
  currency?: string
  selected: boolean
  onSelect: () => void
}

function PlanCard({ plan, currency, selected, onSelect }: PlanCardProps) {
  const { t } = useTranslation('savingsGoals')
  const planName = t(`strategies.${plan.strategy}`)
  const range =
    plan.minAmount === plan.maxAmount
      ? t('wizard.same', { amount: formatMoney(plan.minAmount, currency) })
      : t('wizard.range', { min: formatMoney(plan.minAmount, currency), max: formatMoney(plan.maxAmount, currency) })
  const note = plan.strategy === 'BOARD' ? t('wizard.boardNote') : plan.strategy === 'ROULETTE' ? t('wizard.rouletteNote') : null

  return (
    <Card
      sx={(theme) => ({
        outline: selected ? `2px solid ${theme.palette.primary.main}` : `1px solid ${theme.palette.nexora.outline}`,
        outlineOffset: selected ? -2 : -1,
        bgcolor: selected ? theme.palette.nexora.primarySoft : undefined,
      })}
    >
      <CardActionArea role="radio" aria-checked={selected} onClick={onSelect} sx={{ height: '100%' }}>
        <CardContent>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mb: 0.5, color: 'primary.main' }}>
            {strategyIcon(plan.strategy)}
            <Typography variant="subtitle1" component="h3" sx={{ color: 'text.primary' }}>
              {planName}
            </Typography>
          </Stack>
          <Typography variant="body2" sx={{ color: 'text.secondary', minHeight: 40 }}>
            {t(`strategyDescriptions.${plan.strategy}`)}
          </Typography>
          <Box sx={{ my: 1.5 }}>
            <MiniBars amounts={plan.amounts} aria-label={t('wizard.chartLabel', { plan: planName })} />
          </Box>
          <Typography variant="amount" component="p" sx={{ fontWeight: 700 }}>
            {range}
          </Typography>
          {note && (
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {note}
            </Typography>
          )}
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
