import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { listAccounts } from '../../api/accountsApi'
import { getApiErrorMessage } from '../../api/apiError'
import type { SavingsGoal } from '../../api/savingsGoalsApi'
import { formatDateWithYear, formatMoney } from '../dataviz/format'
import { todayIso } from '../scheduledCharges/schedule'
import BoardGrid from './BoardGrid'
import { contributionDelta, payablePeriods, sourceAccounts } from './savingsPlan'
import { useContribute } from './useSavingsGoals'

interface ContributeDialogProps {
  goal: SavingsGoal
  /** Periodo con el que abre; por defecto, el pendiente más antiguo. */
  initialPeriodId?: string | null
  /** Tablero: casilla ya elegida al abrir (se tocó en el tablero). */
  initialCellId?: string | null
  onClose: () => void
  onContributed: (goal: SavingsGoal) => void
}

/**
 * Aportar a una meta, a la manera del pago de tarjeta: cuenta de origen,
 * monto sugerido editable y fecha. Se monta solo mientras está abierto, así
 * cada apertura parte de los valores de la meta. En el tablero además se
 * elige la casilla; en la ruleta solo se ofrecen los periodos ya girados.
 */
export default function ContributeDialog({ goal, initialPeriodId, initialCellId, onClose, onContributed }: ContributeDialogProps) {
  const { t } = useTranslation('savingsGoals')
  const isBoard = goal.strategy === 'BOARD'
  const periods = payablePeriods(goal.periods).filter((period) => goal.strategy !== 'ROULETTE' || period.cellId !== null)

  const [periodId, setPeriodId] = useState(() => periods.find((p) => p.id === initialPeriodId)?.id ?? periods[0]?.id ?? '')
  const [cellId, setCellId] = useState<string | null>(initialCellId ?? null)
  const [fromAccountId, setFromAccountId] = useState('')
  const [amountText, setAmountText] = useState<string | null>(null)
  const [date, setDate] = useState(todayIso)
  const [error, setError] = useState<string | null>(null)

  const { data: accounts } = useQuery({ queryKey: ['accounts'], queryFn: listAccounts })
  const eligibleAccounts = sourceAccounts(accounts ?? [], goal)

  const period = periods.find((candidate) => candidate.id === periodId)
  const choosesCell = isBoard && period !== undefined && period.cellId === null
  const cell = choosesCell ? goal.cells.find((candidate) => candidate.id === cellId) : undefined
  const suggested = period?.amount ?? cell?.amount ?? null
  // Mientras el usuario no edite el monto, sigue al sugerido (cambia al elegir otra casilla o periodo).
  const amount = amountText ?? (suggested !== null ? String(suggested) : '')
  const parsedAmount = Number(amount)
  const amountValid = amount !== '' && Number.isFinite(parsedAmount) && parsedAmount > 0
  const delta = amountValid ? contributionDelta(suggested, parsedAmount) : 0

  const mutation = useContribute(goal.id, {
    onSuccess: (updated) => {
      onClose()
      onContributed(updated)
    },
    onError: (err) => setError(getApiErrorMessage(err, t('common:errors.generic'))),
  })

  const canSubmit = period !== undefined && fromAccountId !== '' && amountValid && date !== '' && (!choosesCell || cell !== undefined)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!canSubmit || !period) return
    setError(null)
    mutation.mutate({
      periodId: period.id,
      fromAccountId,
      amount: parsedAmount,
      date,
      cellId: choosesCell ? cell?.id : undefined,
    })
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{t('contributeDialog.title', { name: goal.name })}</DialogTitle>
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogContent>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}
            {periods.length === 0 && goal.strategy === 'ROULETTE' && <Alert severity="info">{t('contributeDialog.mustSpin')}</Alert>}

            <TextField
              select
              label={t('contributeDialog.period')}
              value={periodId}
              onChange={(event) => {
                setPeriodId(event.target.value)
                setAmountText(null)
              }}
              required
              fullWidth
            >
              {periods.map((option) => (
                <MenuItem key={option.id} value={option.id}>
                  {t('contributeDialog.periodOption', { number: option.number, date: formatDateWithYear(option.dueDate) })}
                  {option.overdue ? ` · ${t('contributeDialog.periodOverdue')}` : ''}
                </MenuItem>
              ))}
            </TextField>

            {choosesCell && (
              <Box>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                  {t('contributeDialog.cell')}
                </Typography>
                <BoardGrid
                  cells={goal.cells}
                  currency={goal.currency}
                  selectedId={cellId}
                  dense
                  onSelect={(selected) => {
                    setCellId(selected.id)
                    setAmountText(null)
                  }}
                />
                {!cell && (
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1 }}>
                    {t('contributeDialog.cellRequired')}
                  </Typography>
                )}
              </Box>
            )}

            {eligibleAccounts.length === 0 ? (
              <Alert severity="info">{t('contributeDialog.noAccounts', { currency: goal.currency })}</Alert>
            ) : (
              <TextField
                select
                label={t('contributeDialog.fromAccount')}
                value={fromAccountId}
                onChange={(event) => setFromAccountId(event.target.value)}
                helperText={t('contributeDialog.toAccount', { account: goal.accountName })}
                required
                fullWidth
                autoFocus
              >
                {eligibleAccounts.map((account) => (
                  <MenuItem key={account.id} value={account.id}>
                    {`${account.name} · ${formatMoney(account.balance, account.currency)}`}
                  </MenuItem>
                ))}
              </TextField>
            )}

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label={t('contributeDialog.amount')}
                type="number"
                value={amount}
                onChange={(event) => setAmountText(event.target.value)}
                helperText={suggested !== null ? t('contributeDialog.suggested', { amount: formatMoney(suggested, goal.currency) }) : undefined}
                required
                fullWidth
                slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
              />
              <TextField
                label={t('contributeDialog.date')}
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Stack>

            {delta !== 0 && (
              <Alert severity="info">
                {t(delta > 0 ? 'contributeDialog.deltaMore' : 'contributeDialog.deltaLess', {
                  delta: formatMoney(Math.abs(delta), goal.currency),
                })}
              </Alert>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>{t('common:actions.cancel')}</Button>
          <Button type="submit" variant="contained" loading={mutation.isPending} disabled={!canSubmit}>
            {t('contributeDialog.submit')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
