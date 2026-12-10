import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import AppCard from '../../ui/AppCard'
import { formatDateShort } from '../../dataviz/format'
import { daysUntil } from '../homeMetrics'
import { useDueText } from '../../creditCards/useDueText'
import type { UpcomingCardPayment } from '../../../api/dashboardApi'
import { linearGradient, onGradient, radii } from '../../../theme/tokens'
import { cardGradientFor } from '../../creditCards/cardsSummary'

interface NextCardPaymentCardProps {
  payment: UpcomingCardPayment | undefined
  today: string
  amount: string
  onOpen: (creditCardId: string) => void
}

/** El pago de tarjeta más cercano: nombre, "Vence en N días · 11 dic" y monto; el ícono lleva el degradado de esa tarjeta. */
export default function NextCardPaymentCard({ payment, today, amount, onOpen }: NextCardPaymentCardProps) {
  const { t } = useTranslation('dashboard')
  const dueText = useDueText()

  if (!payment) {
    return (
      <AppCard title={t('nextCardPayment.title')} sx={{ height: '100%' }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('nextCardPayment.none')}
        </Typography>
      </AppCard>
    )
  }

  return (
    <AppCard onClick={() => onOpen(payment.creditCardId)} sx={{ height: '100%' }}>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 2 }}>
        <Box
          aria-hidden
          // Mismo degradado que esa tarjeta en CreditCardVisual (estable por id).
          sx={{
            width: 52,
            height: 52,
            flexShrink: 0,
            display: 'grid',
            placeItems: 'center',
            borderRadius: `${radii.iconTile}px`,
            background: linearGradient(cardGradientFor(payment.creditCardId).colors),
            color: onGradient,
          }}
        >
          <CreditCardIcon />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('nextCardPayment.title')}
          </Typography>
          <Typography variant="subtitle1" component="p" noWrap>
            {payment.creditCardName}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {dueText(daysUntil(today, payment.dueDate))} · {formatDateShort(payment.dueDate)}
          </Typography>
        </Box>
        <Typography variant="amount" sx={{ fontSize: '1.125rem', fontWeight: 700 }}>
          {amount}
        </Typography>
      </Stack>
    </AppCard>
  )
}
