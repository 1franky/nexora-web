import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AppCard from '../ui/AppCard'
import ProgressBar from '../ui/ProgressBar'
import { formatMoney } from '../dataviz/format'
import type { MonthTotals } from './monthMetrics'

interface MonthBalanceCardProps {
  /** "Balance de diciembre" o "Balance del periodo". */
  title: string
  totals: MonthTotals
}

/** Ingresos, gastos y lo que queda del mes o rango, con la barra de cuánto del ingreso ya se gastó. */
export default function MonthBalanceCard({ title, totals }: MonthBalanceCardProps) {
  const { t } = useTranslation('reports')
  const left = totals.income - totals.spending
  const usedPercent = totals.income > 0 ? Math.round((totals.spending / totals.income) * 100) : null

  const figure = (label: string, value: string, color: string, align: 'left' | 'right' = 'left') => (
    <Box sx={{ textAlign: align, minWidth: 0 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography variant="amount" component="p" sx={{ color, fontWeight: 700, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
        {value}
      </Typography>
    </Box>
  )

  return (
    <AppCard title={title}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1.5, mb: 2 }}>
        {figure(t('balance.income'), `+${formatMoney(totals.income)}`, 'success.main')}
        {figure(t('balance.spending'), `-${formatMoney(totals.spending)}`, 'error.main')}
        {figure(t('balance.left'), formatMoney(left), left < 0 ? 'error.main' : 'text.primary', 'right')}
      </Stack>
      <ProgressBar used={totals.spending} total={totals.income} aria-label={t('balance.barLabel')} />
      <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
        {usedPercent === null ? t('balance.noIncome') : t('balance.used', { percent: usedPercent })}
      </Typography>
    </AppCard>
  )
}
