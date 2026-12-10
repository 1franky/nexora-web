import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import type { Account } from '../../api/accountsApi'
import type { Category } from '../../api/categoriesApi'
import ChartCard from '../dataviz/ChartCard'
import MonthlyBarChart from '../dataviz/MonthlyBarChart'
import { formatMoney, formatMonthLong, formatMonthShort } from '../dataviz/format'
import AppCard from '../ui/AppCard'
import EmptyState from '../ui/EmptyState'
import StatTile from '../ui/StatTile'
import { monthKey, shiftMonth } from '../ui/calendar'
import { categoryPalette } from '../../theme/tokens'
import { pickByOrder } from '../../theme/pickColor'
import MonthBalanceCard from './MonthBalanceCard'
import ShareList, { type ShareRow } from './ShareList'
import SpendingDonut from './SpendingDonut'
import StackedShareBar from './StackedShareBar'
import type { Share } from './monthMetrics'
import { wholeMonthOf, type DateRange } from './range'
import type { ReportMetrics } from './useReportMetrics'

interface MetricsOverviewProps {
  metrics: ReportMetrics
  range: DateRange
  categories: readonly Category[]
  accounts: readonly Account[]
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
const monthName = new Intl.DateTimeFormat('es-MX', { month: 'long' })

/** Tiles, balance, gasto por categoría y por forma de pago, ingresos por categoría y tendencias del rango. */
export default function MetricsOverview({ metrics, range, categories, accounts }: MetricsOverviewProps) {
  const { t } = useTranslation('reports')
  const palette = categoryPalette[useTheme().palette.mode]
  const month = wholeMonthOf(range)
  const { change, averages, totals } = metrics

  // Colores por orden (no por id): en la dona, sus listas y la barra no se repiten mientras alcance la paleta.
  const withColors = (shares: Share[], labelOf: (key: string) => string): ShareRow[] =>
    shares.map((share, index) => {
      const { key: colorKey, main: color } = pickByOrder(palette, index)
      return { ...share, label: labelOf(share.key), color, colorKey }
    })
  const categoryNames = new Map(categories.map((c) => [c.id, c.name]))
  const accountNames = new Map(accounts.map((a) => [a.id, a.name]))
  const categoryLabel = (key: string) => categoryNames.get(key) ?? t('noCategory')
  const spendingRows = withColors(metrics.spendingByCategory, categoryLabel)
  const incomeRows = withColors(metrics.incomeByCategory, categoryLabel)
  const accountRows = withColors(metrics.byAccount, (key) => accountNames.get(key) ?? '—')

  const comparedWith = month ? formatMonthShort(monthKey(shiftMonth(month, -1))) : t('tiles.previousPeriod')
  const balanceTitle = month ? t('balance.title', { month: monthName.format(new Date(month.year, month.month - 1, 1)) }) : t('balance.periodTitle')
  const incomeSeries = metrics.series.map((p) => ({ month: p.month, amount: p.income }))
  const spendingSeries = metrics.series.map((p) => ({ month: p.month, amount: p.spending }))

  return (
    <Stack sx={{ gap: 2 }}>
      <Grid container spacing={{ xs: 1, sm: 2 }}>
        <Grid size={4}>
          <StatTile
            label={t('tiles.spent')}
            value={formatMoney(totals.spending)}
            caption={
              change !== null && (
                <Box component="span" sx={{ color: change > 0 ? 'error.main' : 'success.main', fontWeight: 600 }}>
                  {t('tiles.change', { arrow: change > 0 ? '↑' : '↓', percent: Math.round(Math.abs(change) * 100), period: comparedWith })}
                </Box>
              )
            }
          />
        </Grid>
        <Grid size={4}>
          <StatTile label={t('tiles.dailyAverage')} value={formatMoney(averages.daily)} caption={t('tiles.days', { count: averages.days })} />
        </Grid>
        <Grid size={4}>
          <StatTile label={t('tiles.weeklyAverage')} value={formatMoney(averages.weekly)} />
        </Grid>
      </Grid>

      <MonthBalanceCard title={balanceTitle} totals={totals} />

      <Grid container spacing={2} sx={{ alignItems: 'flex-start' }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <AppCard title={t('byCategory.title')}>
            {spendingRows.length === 0 ? (
              <EmptyState title={t('byCategory.empty')} />
            ) : (
              <Stack sx={{ gap: 3 }}>
                <SpendingDonut segments={spendingRows} total={totals.spending} totalLabel={t('byCategory.total')} />
                <ShareList rows={spendingRows} iconType="EXPENSE" />
              </Stack>
            )}
          </AppCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Stack sx={{ gap: 2 }}>
            {accountRows.length > 0 && (
              <AppCard title={t('byAccount.title')}>
                <StackedShareBar rows={accountRows} />
              </AppCard>
            )}
            <AppCard title={t('incomeByCategory.title')}>
              {incomeRows.length === 0 ? (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {t('incomeByCategory.empty')}
                </Typography>
              ) : (
                <ShareList rows={incomeRows} iconType="INCOME" />
              )}
            </AppCard>
          </Stack>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard
            title={t('trends.monthlyIncome')}
            renderChart={() => <MonthlyBarChart data={incomeSeries} formatValue={formatMoney} />}
            renderTable={() => <MonthlyTable rows={incomeSeries} monthLabel={t('table.month')} amountLabel={t('table.amount')} />}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard
            title={t('trends.monthlySpending')}
            renderChart={() => <MonthlyBarChart data={spendingSeries} formatValue={formatMoney} />}
            renderTable={() => <MonthlyTable rows={spendingSeries} monthLabel={t('table.month')} amountLabel={t('table.amount')} />}
          />
        </Grid>
      </Grid>
    </Stack>
  )
}

function MonthlyTable({ rows, monthLabel, amountLabel }: { rows: { month: string; amount: number }[]; monthLabel: string; amountLabel: string }) {
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{monthLabel}</TableCell>
            <TableCell align="right">{amountLabel}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.month}>
              <TableCell>{capitalize(formatMonthLong(row.month))}</TableCell>
              <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {formatMoney(row.amount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
