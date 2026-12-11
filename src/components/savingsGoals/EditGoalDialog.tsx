import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import InputAdornment from '@mui/material/InputAdornment'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { getApiErrorMessage } from '../../api/apiError'
import type { SavingsGoal } from '../../api/savingsGoalsApi'
import { useUpdateSavingsGoal } from './useSavingsGoals'

interface EditGoalDialogProps {
  goal: SavingsGoal
  onClose: () => void
}

/** Editar nombre y meta (la cuenta y el plan son fijos). Se monta solo mientras está abierto. */
export default function EditGoalDialog({ goal, onClose }: EditGoalDialogProps) {
  const { t } = useTranslation('savingsGoals')
  const [name, setName] = useState(goal.name)
  const [targetAmount, setTargetAmount] = useState(String(goal.targetAmount))
  const [error, setError] = useState<string | null>(null)
  const mutation = useUpdateSavingsGoal(goal.id, {
    onSuccess: onClose,
    onError: (err) => setError(getApiErrorMessage(err, t('common:errors.generic'))),
  })

  const parsedTarget = Number(targetAmount)
  const canSubmit = name.trim() !== '' && Number.isInteger(parsedTarget) && parsedTarget > 0

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!canSubmit) return
    setError(null)
    mutation.mutate({ name: name.trim(), targetAmount: parsedTarget })
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>{t('editDialog.title')}</DialogTitle>
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogContent>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              label={t('editDialog.name')}
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              fullWidth
              autoFocus
              slotProps={{ htmlInput: { maxLength: 120 } }}
            />
            <TextField
              label={t('editDialog.targetAmount')}
              type="number"
              value={targetAmount}
              onChange={(event) => setTargetAmount(event.target.value)}
              helperText={t('editDialog.targetHint')}
              required
              fullWidth
              slotProps={{
                htmlInput: { min: 1, step: 1, inputMode: 'numeric' },
                input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
              }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>{t('common:actions.cancel')}</Button>
          <Button type="submit" variant="contained" loading={mutation.isPending} disabled={!canSubmit}>
            {t('common:actions.save')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
