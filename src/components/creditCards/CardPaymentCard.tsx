import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart'
import EventRepeatIcon from '@mui/icons-material/EventRepeat'
import PaymentsIcon from '@mui/icons-material/Payments'
import ScheduleIcon from '@mui/icons-material/Schedule'
import type { CreditCard } from '../../api/creditCardsApi'
import AppCard from '../ui/AppCard'
import PillButton from '../ui/PillButton'
import { formatDayLong, formatMoney } from '../dataviz/format'
import { daysUntil } from '../dashboard/homeMetrics'
import { useDueText } from './useDueText'

interface CardPaymentCardProps {
  card: CreditCard
  today: string
  onPay: () => void
  onPurchase: () => void
  onInstallmentPlan: () => void
}

/**
 * Próximo pago y las acciones de la tarjeta en píldora: pagar (primaria),
 * registrar compra y nuevo plan MSI/MCI (tonales). En móvil van una por
 * renglón a todo lo ancho para no desbordar.
 */
export default function CardPaymentCard({ card, today, onPay, onPurchase, onInstallmentPlan }: CardPaymentCardProps) {
  const { t } = useTranslation('creditCards')
  const dueText = useDueText()

  return (
    <AppCard>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('detail.payBefore')}
          </Typography>
          <Typography variant="subtitle1" component="p">
            {formatDayLong(card.nextPaymentDueDate)}
          </Typography>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('debt')}
          </Typography>
          <Typography variant="heroAmount" component="p" sx={{ fontSize: { xs: '1.75rem', sm: '2rem' } }}>
            {formatMoney(card.currentDebt, card.currency)}
          </Typography>
        </Box>
      </Stack>
      {card.currentDebt > 0 && (
        <Chip size="small" icon={<ScheduleIcon />} label={dueText(daysUntil(today, card.nextPaymentDueDate))} sx={{ mt: 1 }} />
      )}
      <Stack sx={{ gap: 1.25, mt: 2.5 }}>
        <PillButton fullWidth size="large" startIcon={<PaymentsIcon />} onClick={onPay}>
          {t('detail.payCard')}
        </PillButton>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.25 }}>
          <PillButton tone="tonal" fullWidth startIcon={<AddShoppingCartIcon />} onClick={onPurchase}>
            {t('detail.recordPurchase')}
          </PillButton>
          <PillButton tone="tonal" fullWidth startIcon={<EventRepeatIcon />} onClick={onInstallmentPlan}>
            {t('installments.newPlan')}
          </PillButton>
        </Stack>
      </Stack>
    </AppCard>
  )
}
