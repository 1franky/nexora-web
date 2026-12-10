import { useTranslation } from 'react-i18next'
import Typography from '@mui/material/Typography'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import EventRepeatIcon from '@mui/icons-material/EventRepeat'
import AppCard from '../../ui/AppCard'
import CategoryIconTile from '../../ui/CategoryIconTile'
import MovementRow from '../../ui/MovementRow'
import { movementSubtitle } from '../../ui/movements'
import type { UpcomingPayment } from '../homeMetrics'

interface UpcomingPaymentsCardProps {
  payments: UpcomingPayment[]
  formatAmount: (payment: UpcomingPayment) => string
  onOpen: (payment: UpcomingPayment) => void
}

/** Pagos de tarjeta y cargos programados de los próximos 30 días. */
export default function UpcomingPaymentsCard({ payments, formatAmount, onOpen }: UpcomingPaymentsCardProps) {
  const { t } = useTranslation('dashboard')

  return (
    <AppCard title={t('upcoming.title')} action={<Typography variant="body2" sx={{ color: 'text.secondary' }}>{t('upcoming.subtitle')}</Typography>} sx={{ height: '100%' }}>
      {payments.length === 0 ? (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('upcoming.empty')}
        </Typography>
      ) : (
        payments.map((payment) => (
          <MovementRow
            key={`${payment.kind}-${payment.id}`}
            icon={<CategoryIconTile id={payment.id} icon={payment.kind === 'card' ? <CreditCardIcon /> : <EventRepeatIcon />} />}
            title={payment.name}
            subtitle={movementSubtitle({ date: payment.date, method: t(`upcoming.${payment.kind}`) })}
            amount={formatAmount(payment)}
            onClick={() => onOpen(payment)}
          />
        ))
      )}
    </AppCard>
  )
}
