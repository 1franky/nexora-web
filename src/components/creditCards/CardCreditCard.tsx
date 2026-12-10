import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { CreditCard } from '../../api/creditCardsApi'
import AppCard from '../ui/AppCard'
import ProgressBar from '../ui/ProgressBar'
import { progressOf } from '../ui/progress'
import { formatDateWithYear, formatMoney } from '../dataviz/format'

/** Crédito usado y disponible con la barra (verde, ámbar desde 80 %, rojo excedido), más límite, corte y pago. */
export default function CardCreditCard({ card }: { card: CreditCard }) {
  const { t } = useTranslation('creditCards')
  const money = (value: number) => formatMoney(value, card.currency)
  const { percent } = progressOf(card.currentDebt, card.creditLimit)
  const row = (label: string, value: string) => (
    <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 2, py: 1 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right' }}>
        {value}
      </Typography>
    </Stack>
  )

  return (
    <AppCard>
      <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 2, mb: 1.5 }}>
        <Box>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('detail.creditUsed')}
          </Typography>
          <Typography variant="amount" component="p" sx={{ fontSize: '1.375rem', fontWeight: 700 }}>
            {money(card.currentDebt)}
          </Typography>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('available')}
          </Typography>
          <Typography variant="amount" component="p" sx={{ fontSize: '1.375rem', fontWeight: 700, color: 'success.main' }}>
            {money(card.availableCredit)}
          </Typography>
        </Box>
      </Stack>
      <ProgressBar used={card.currentDebt} total={card.creditLimit} aria-label={t('detail.creditUsed')} />
      <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1, mb: 1 }}>
        {t('detail.percentOfLimit', { percent, limit: money(card.creditLimit) })}
      </Typography>
      <Divider />
      {row(t('detail.creditLimit'), money(card.creditLimit))}
      <Divider />
      {row(t('nextClosingDate'), t('detail.dayAndDate', { day: card.closingDay, date: formatDateWithYear(card.nextClosingDate) }))}
      <Divider />
      {row(t('nextPaymentDueDate'), t('detail.dayAndDate', { day: card.paymentDueDay, date: formatDateWithYear(card.nextPaymentDueDate) }))}
    </AppCard>
  )
}
