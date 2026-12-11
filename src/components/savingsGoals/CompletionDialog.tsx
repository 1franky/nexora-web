import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import Typography from '@mui/material/Typography'
import { keyframes } from '@mui/material/styles'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import type { SavingsGoal } from '../../api/savingsGoalsApi'
import { formatMoney } from '../dataviz/format'

const pop = keyframes`
  0% { transform: scale(0.4); opacity: 0; }
  60% { transform: scale(1.15); opacity: 1; }
  100% { transform: scale(1); }
`

const rise = keyframes`
  0% { transform: translateY(0) scale(1); opacity: 0; }
  20% { opacity: 1; }
  100% { transform: translateY(-70px) scale(0.6); opacity: 0; }
`

const SPARKS = [
  { left: '18%', color: 'primary.main', delay: 0 },
  { left: '32%', color: 'success.main', delay: 180 },
  { left: '50%', color: 'warning.main', delay: 60 },
  { left: '66%', color: 'info.main', delay: 240 },
  { left: '82%', color: 'error.light', delay: 120 },
]

/** Celebración sencilla al cumplir la meta. Sin animación con prefers-reduced-motion. */
export default function CompletionDialog({ goal, onClose }: { goal: SavingsGoal; onClose: () => void }) {
  const { t } = useTranslation('savingsGoals')
  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogContent sx={{ textAlign: 'center', pt: 4 }}>
        <Box sx={{ position: 'relative', height: 96, mb: 2 }}>
          {SPARKS.map((spark) => (
            <Box
              key={spark.left}
              aria-hidden
              sx={{
                position: 'absolute',
                bottom: 8,
                left: spark.left,
                width: 10,
                height: 10,
                borderRadius: '50%',
                bgcolor: spark.color,
                opacity: 0,
                animation: `${rise} 1.4s ease-out ${spark.delay}ms 2`,
                '@media (prefers-reduced-motion: reduce)': { display: 'none' },
              }}
            />
          ))}
          <Box
            aria-hidden
            sx={(theme) => ({
              width: 88,
              height: 88,
              mx: 'auto',
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              bgcolor: theme.palette.nexora.primarySoft,
              color: theme.palette.warning.main,
              animation: `${pop} 600ms ease-out`,
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
              '& svg': { fontSize: 52 },
            })}
          >
            <EmojiEventsIcon />
          </Box>
        </Box>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>
          {t('celebration.title')}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', mt: 1 }}>
          {t('celebration.description', { amount: formatMoney(goal.contributedAmount, goal.currency), name: goal.name })}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
        <Button variant="contained" onClick={onClose} autoFocus>
          {t('celebration.close')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
