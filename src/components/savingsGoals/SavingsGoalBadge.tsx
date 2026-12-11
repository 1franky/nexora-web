import { useTranslation } from 'react-i18next'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import SavingsIcon from '@mui/icons-material/Savings'

/** Distintivo «Meta» para movimientos con savingsGoalId (aportaciones a una meta de ahorro). */
export default function SavingsGoalBadge() {
  const { t } = useTranslation('savingsGoals')
  return (
    <Tooltip title={t('badgeHint')}>
      <Chip size="small" color="success" variant="outlined" icon={<SavingsIcon />} label={t('badge')} />
    </Tooltip>
  )
}
