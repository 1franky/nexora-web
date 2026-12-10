import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AppCard from '../ui/AppCard'
import ProgressBar from '../ui/ProgressBar'
import { progressOf } from '../ui/progress'
import { formatDateShort, formatMoney } from '../dataviz/format'
import { useDueText } from './useDueText'
import type { CardsSummary } from './cardsSummary'

/** «Por pagar» (deuda actual de las tarjetas activas), próximo pago y crédito usado del total. */
export default function ToPaySummaryCard({ summary }: { summary: CardsSummary }) {
  const { t } = useTranslation('creditCards')
  const dueText = useDueText()
  const money = (value: number) => formatMoney(value, summary.currency)
  const { percent } = progressOf(summary.debt, summary.limit)
  const next = summary.nextPayment

  return (
    <AppCard>
      <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 2, mb: 2 }}>
        <Box>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('summary.toPay')}
          </Typography>
          <Typography variant="heroAmount" component="p" sx={{ fontSize: { xs: '1.75rem', sm: '2.25rem' } }}>
            {money(summary.debt)}
          </Typography>
        </Box>
        {next && (
          <Box sx={{ textAlign: 'right', minWidth: 0 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('nextPaymentDueDate')}
            </Typography>
            <Typography variant="subtitle1" component="p" noWrap>
              {next.name}
            </Typography>
            <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 600 }}>
              {formatDateShort(next.date)} · {dueText(next.daysLeft)}
            </Typography>
          </Box>
        )}
      </Stack>
      <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 2, mb: 1 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('summary.usedPercent', { percent })}
        </Typography>
        <Typography variant="amount" sx={{ fontWeight: 700 }}>
          {t('summary.usedOfLimit', { used: money(summary.debt), limit: money(summary.limit) })}
        </Typography>
      </Stack>
      <ProgressBar used={summary.debt} total={summary.limit} aria-label={t('summary.usedPercent', { percent })} />
      <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
        {t('summary.availableTotal', { amount: money(summary.available) })}
      </Typography>
    </AppCard>
  )
}
