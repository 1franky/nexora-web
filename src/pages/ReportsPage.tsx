import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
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
import { listAccounts } from '../api/accountsApi'
import { listCategories } from '../api/categoriesApi'
import { getReport } from '../api/reportsApi'
import type { Transaction } from '../api/transactionsApi'
import ChartCard from '../components/dataviz/ChartCard'
import MonthlyBarChart from '../components/dataviz/MonthlyBarChart'
import { formatMoney, formatMonthLong, formatMonthShort } from '../components/dataviz/format'
import MonthBalanceCard from '../components/reports/MonthBalanceCard'
import ShareList, { type ShareRow } from '../components/reports/ShareList'
import SpendingDonut from '../components/reports/SpendingDonut'
import StackedShareBar from '../components/reports/StackedShareBar'
import { isIncome, monthAverages, monthShares, monthTotals, monthlySeries, variation, type Share } from '../components/reports/monthMetrics'
import AppCard from '../components/ui/AppCard'
import EmptyState from '../components/ui/EmptyState'
import MonthSwitcher from '../components/ui/MonthSwitcher'
import PageHeader from '../components/ui/PageHeader'
import StatTile from '../components/ui/StatTile'
import { daysInMonth, localTodayIso, monthKey, shiftMonth, type YearMonth } from '../components/ui/calendar'
import { categoryPalette } from '../theme/tokens'
import { pickByKey } from '../theme/pickColor'

/** Meses de la tendencia (incluye el elegido); el anterior también sirve para la variación. */
const TREND_MONTHS = 6

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
const byCategory = (transaction: Transaction) => transaction.categoryId ?? ''

export default function ReportsPage() {
  const { t } = useTranslation('reports')
  const theme = useTheme()
  const today = localTodayIso()
  const [month, setMonth] = useState<YearMonth>({ year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) })

  const months = useMemo(() => Array.from({ length: TREND_MONTHS }, (_, index) => shiftMonth(month, index - TREND_MONTHS + 1)), [month])
  const from = `${monthKey(months[0])}-01`
  const to = `${monthKey(month)}-${daysInMonth(month)}`

  const { data: accounts } = useQuery({ queryKey: ['accounts'], queryFn: listAccounts })
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: ['reports', from, to],
    queryFn: () => getReport({ from, to }),
    placeholderData: keepPreviousData,
  })

  const metrics = useMemo(() => {
    const transactions = data?.transactions ?? []
    const totals = monthTotals(transactions, month)
    return {
      totals,
      averages: monthAverages(totals.spending, month, today),
      change: variation(totals.spending, monthTotals(transactions, shiftMonth(month, -1)).spending),
      spendingByCategory: monthShares(transactions, month, byCategory),
      incomeByCategory: monthShares(transactions, month, byCategory, isIncome),
      byAccount: monthShares(transactions, month, (transaction) => transaction.accountId),
      series: monthlySeries(transactions, months),
    }
  }, [data, month, months, today])

  const palette = categoryPalette[theme.palette.mode]
  // Mismo color que el cuadro de la fila en Movimientos: por id de categoría; sin categoría, por tipo.
  const categoryRows = (shares: Share[], fallbackKey: string): ShareRow[] => {
    const names = new Map((categories ?? []).map((c) => [c.id, c.name]))
    return shares.map((share) => ({ ...share, label: names.get(share.key) ?? t('noCategory'), color: pickByKey(palette, share.key || fallbackKey).main }))
  }
  // Cuentas: colores por orden (no por id) para que en una misma barra nunca se repitan.
  const accountNames = new Map((accounts ?? []).map((a) => [a.id, a.name]))
  const accountRows: ShareRow[] = metrics.byAccount.map((share, index) => ({
    ...share,
    label: accountNames.get(share.key) ?? '—',
    color: palette[index % palette.length].main,
  }))

  const monthName = new Intl.DateTimeFormat('es-MX', { month: 'long' }).format(new Date(month.year, month.month - 1, 1))
  const previousMonthShort = formatMonthShort(monthKey(shiftMonth(month, -1)))
  const spendingRows = categoryRows(metrics.spendingByCategory, 'EXPENSE')
  const incomeRows = categoryRows(metrics.incomeByCategory, 'INCOME')
  const { change, averages, totals } = metrics

  return (
    <Box>
      <PageHeader title={t('title')} />
      <Box sx={{ mb: 3, maxWidth: { md: 520 } }}>
        <MonthSwitcher value={month} onChange={setMonth} />
      </Box>

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {isError && <Alert severity="error">{t('common:errors.generic')}</Alert>}

      {data && (
        <Stack sx={{ gap: 2, opacity: isFetching ? 0.6 : 1, transition: 'opacity 0.15s ease' }}>
          <Grid container spacing={{ xs: 1, sm: 2 }}>
            <Grid size={4}>
              <StatTile
                label={t('tiles.spent')}
                value={formatMoney(totals.spending)}
                caption={
                  change !== null && (
                    <Box component="span" sx={{ color: change > 0 ? 'error.main' : 'success.main', fontWeight: 600 }}>
                      {t('tiles.change', { arrow: change > 0 ? '↑' : '↓', percent: Math.round(Math.abs(change) * 100), month: previousMonthShort })}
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

          <MonthBalanceCard monthName={monthName} totals={totals} />

          <Grid container spacing={2} sx={{ alignItems: 'flex-start' }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <AppCard title={t('byCategory.title')}>
                {spendingRows.length === 0 ? (
                  <EmptyState title={t('byCategory.empty')} />
                ) : (
                  <Stack sx={{ gap: 3 }}>
                    <SpendingDonut
                      segments={spendingRows.map((row) => ({ key: row.key, label: row.label, amount: row.amount, color: row.color }))}
                      total={totals.spending}
                      totalLabel={t('byCategory.total')}
                    />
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
                renderChart={() => <MonthlyBarChart data={metrics.series.map((p) => ({ month: p.month, amount: p.income }))} formatValue={formatMoney} />}
                renderTable={() => <MonthlyTable rows={metrics.series.map((p) => ({ month: p.month, amount: p.income }))} monthLabel={t('table.month')} amountLabel={t('table.amount')} />}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <ChartCard
                title={t('trends.monthlySpending')}
                renderChart={() => <MonthlyBarChart data={metrics.series.map((p) => ({ month: p.month, amount: p.spending }))} formatValue={formatMoney} />}
                renderTable={() => <MonthlyTable rows={metrics.series.map((p) => ({ month: p.month, amount: p.spending }))} monthLabel={t('table.month')} amountLabel={t('table.amount')} />}
              />
            </Grid>
          </Grid>
        </Stack>
      )}
    </Box>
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
