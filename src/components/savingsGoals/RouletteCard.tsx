import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { keyframes } from '@mui/material/styles'
import CasinoIcon from '@mui/icons-material/Casino'
import type { SavingsGoal } from '../../api/savingsGoalsApi'
import { getApiErrorMessage } from '../../api/apiError'
import { formatDateWithYear, formatMoney } from '../dataviz/format'
import AppCard from '../ui/AppCard'
import PillButton from '../ui/PillButton'
import { useSpin } from './useSavingsGoals'

const SPIN_MS = 1600

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(1440deg); }
`

const WHEEL_COLORS = ['primary.main', 'success.main', 'warning.main', 'info.main', 'secondary.main', 'error.light']

interface RouletteCardProps {
  goal: SavingsGoal
  onContribute: (periodId: string) => void
}

/**
 * Ruleta (ROULETTE): gira para el periodo pendiente más antiguo que aún no
 * tiene monto. La animación dura lo mismo que la espera mínima del hook, así
 * el monto no se ve antes de que la ruleta se detenga. Con
 * prefers-reduced-motion no hay giro: el resultado aparece de inmediato.
 */
export default function RouletteCard({ goal, onContribute }: RouletteCardProps) {
  const { t } = useTranslation('savingsGoals')
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [error, setError] = useState<string | null>(null)
  const spinMutation = useSpin(goal.id, {
    minDurationMs: reducedMotion ? 0 : SPIN_MS,
    onError: (err) => setError(getApiErrorMessage(err, t('common:errors.generic'))),
  })

  const pending = goal.periods.filter((period) => period.status === 'PENDING').sort((a, b) => a.number - b.number)
  // Un periodo ya girado y sin pagar va primero: hay que aportarlo antes de girar otro.
  const spunPending = pending.find((period) => period.cellId !== null)
  const toSpin = pending.find((period) => period.cellId === null)
  const remaining = goal.cells.filter((cell) => cell.status === 'PENDING' && cell.periodId === null).length
  const active = goal.status === 'ACTIVE'
  const spinning = spinMutation.isPending

  return (
    <AppCard title={t('detail.roulette')}>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 3, alignItems: 'center' }}>
        <Box
          aria-hidden
          sx={{
            width: 120,
            height: 120,
            flexShrink: 0,
            borderRadius: '50%',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: (theme) => `0 0 0 4px ${theme.palette.nexora.primarySoft}`,
            animation: spinning && !reducedMotion ? `${spin} ${SPIN_MS}ms cubic-bezier(0.2, 0.7, 0.2, 1)` : 'none',
          }}
        >
          {WHEEL_COLORS.map((color, index) => (
            <Box
              key={color}
              sx={{
                position: 'absolute',
                inset: 0,
                bgcolor: color,
                clipPath: 'polygon(50% 50%, 100% 21.1%, 100% 78.9%)',
                transform: `rotate(${index * 60}deg) scale(1.5)`,
                opacity: 0.85,
              }}
            />
          ))}
          <Box sx={{ position: 'absolute', inset: '38%', borderRadius: '50%', bgcolor: 'background.paper', display: 'grid', placeItems: 'center' }}>
            <CasinoIcon fontSize="small" color="primary" />
          </Box>
        </Box>
        <Box sx={{ flex: 1, minWidth: 0, textAlign: { xs: 'center', sm: 'left' } }}>
          {error && (
            <Alert severity="error" sx={{ mb: 1.5 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          {active && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('detail.rouletteHint', { count: remaining })}
            </Typography>
          )}
          <Box aria-live="polite" sx={{ my: 1 }}>
            {spinning ? (
              <Typography variant="h6" component="p">
                {t('detail.spinning')}
              </Typography>
            ) : (
              spunPending &&
              spunPending.amount !== null && (
                <>
                  <Typography variant="h5" component="p" sx={{ fontWeight: 700 }}>
                    {t('detail.spinResult', { amount: formatMoney(spunPending.amount, goal.currency) })}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {t('detail.periodSpun', { number: spunPending.number, date: formatDateWithYear(spunPending.dueDate) })}
                  </Typography>
                </>
              )
            )}
          </Box>
          {active && (
            <Stack direction="row" sx={{ gap: 1, justifyContent: { xs: 'center', sm: 'flex-start' } }}>
              {spunPending && !spinning ? (
                <PillButton onClick={() => onContribute(spunPending.id)}>{t('detail.contribute')}</PillButton>
              ) : (
                toSpin && (
                  <PillButton
                    startIcon={<CasinoIcon />}
                    loading={spinning}
                    onClick={() => {
                      setError(null)
                      spinMutation.mutate(toSpin.id)
                    }}
                  >
                    {t('detail.spin')}
                  </PillButton>
                )
              )}
            </Stack>
          )}
        </Box>
      </Stack>
    </AppCard>
  )
}
