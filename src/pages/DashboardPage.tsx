import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TuneIcon from '@mui/icons-material/Tune'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import TodayIcon from '@mui/icons-material/Today'
import DateRangeIcon from '@mui/icons-material/DateRange'
import SpeedIcon from '@mui/icons-material/Speed'
import { useAuth } from '../auth/AuthContext'
import { getDashboardSummary, type DashboardSummary } from '../api/dashboardApi'
import { listTransactions } from '../api/transactionsApi'
import { useScheduledCharges } from '../components/scheduledCharges/useScheduledCharges'
import StatTile from '../components/ui/StatTile'
import HeroSummaryCard from '../components/ui/HeroSummaryCard'
import PageHeader from '../components/ui/PageHeader'
import CircleIconButton from '../components/ui/CircleIconButton'
import MonthSwitcher from '../components/ui/MonthSwitcher'
import { localTodayIso, type YearMonth } from '../components/ui/calendar'
import ChartCard from '../components/dataviz/ChartCard'
import RankedBarChart from '../components/dataviz/RankedBarChart'
import MonthlyBarChart from '../components/dataviz/MonthlyBarChart'
import TrendLineChart from '../components/dataviz/TrendLineChart'
import EmptyChartState from '../components/dataviz/EmptyChartState'
import { formatCurrency, formatCurrencyCompact, formatCurrencyIn, formatMonthLong } from '../components/dataviz/format'
import { WIDGET_BY_ID, type WidgetId } from '../components/dashboard/widgetDefinitions'
import { useDashboardLayout } from '../components/dashboard/useDashboardLayout'
import CustomizeDashboardDialog from '../components/dashboard/CustomizeDashboardDialog'
import { lastDays, spendingSummary, upcomingFromScheduledCharges, upcomingWithin, type UpcomingPayment } from '../components/dashboard/homeMetrics'
import LastDaysChart from '../components/dashboard/widgets/LastDaysChart'
import NextCardPaymentCard from '../components/dashboard/widgets/NextCardPaymentCard'
import UpcomingPaymentsCard from '../components/dashboard/widgets/UpcomingPaymentsCard'
import RecentMovementsCard from '../components/dashboard/widgets/RecentMovementsCard'

const HIDDEN_AMOUNT = '$ ••••'
/** El API manda 10; en Inicio bastan unos pocos (la lista completa está en Movimientos). */
const RECENT_LIMIT = 6

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

const longDate = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })
const monthName = new Intl.DateTimeFormat('es-MX', { month: 'long' })

function toYearMonth(isoDate: string): YearMonth {
  return { year: Number(isoDate.slice(0, 4)), month: Number(isoDate.slice(5, 7)) }
}

const monthKey = ({ year, month }: YearMonth) => `${year}-${String(month).padStart(2, '0')}`

const GRID_SIZE = {
  quarter: { xs: 6, sm: 4, md: 3 },
  half: { xs: 12, md: 6 },
} as const

export default function DashboardPage() {
  const { t } = useTranslation('dashboard')
  const { user } = useAuth()
  const navigate = useNavigate()
  const today = localTodayIso()
  const [month, setMonth] = useState<YearMonth>(() => toYearMonth(today))
  const [amountsHidden, setAmountsHidden] = useState(false)
  const [customizeOpen, setCustomizeOpen] = useState(false)
  const { layout, visibleWidgetIds, toggleVisible, move, resetToDefault } = useDashboardLayout()

  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: ['dashboard', monthKey(month)],
    queryFn: () => getDashboardSummary(monthKey(month)),
    placeholderData: keepPreviousData,
  })
  // Misma queryKey que Movimientos con "todas las cuentas": se comparte el caché.
  const { data: transactions = [] } = useQuery({ queryKey: ['transactions', undefined], queryFn: () => listTransactions() })
  const { data: scheduledCharges = [] } = useScheduledCharges()

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (isError || !data) {
    return <Alert severity="error">{t('common:errors.generic')}</Alert>
  }

  const renderers = buildRenderers({
    dashboard: data,
    summary: spendingSummary(transactions, today, month),
    sevenDays: lastDays(transactions, today),
    upcoming: upcomingWithin(
      [
        ...data.upcomingPayments.map((payment): UpcomingPayment => ({
          kind: 'card',
          id: payment.creditCardId,
          name: payment.creditCardName,
          date: payment.dueDate,
          amount: payment.expectedPayment,
          currency: 'MXN',
        })),
        ...upcomingFromScheduledCharges(scheduledCharges),
      ],
      today,
    ),
    today,
    monthLabel: monthName.format(new Date(month.year, month.month - 1, 1)),
    format: amountFormatters(amountsHidden),
    t,
    navigate,
  })

  return (
    <Box sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 0.15s ease' }}>
      <PageHeader
        overline={capitalize(longDate.format(new Date(`${today}T12:00:00`)))}
        title={t('greeting', { name: user?.displayName })}
        actions={
          <>
            <AmountsVisibilityButton hidden={amountsHidden} onToggle={() => setAmountsHidden((hidden) => !hidden)} />
            <CircleIconButton aria-label={t('actions.customize')} onClick={() => setCustomizeOpen(true)}>
              <TuneIcon />
            </CircleIconButton>
          </>
        }
      />

      <Box sx={{ maxWidth: 420, mb: 3 }}>
        <MonthSwitcher value={month} onChange={setMonth} />
      </Box>

      {visibleWidgetIds.length === 0 ? (
        <EmptyChartState message={t('customize.empty')} />
      ) : (
        // Arriba, no estiradas: una tarjeta corta junto a una lista larga no debe crecer con huecos.
        <Grid container spacing={2} sx={{ alignItems: 'flex-start' }}>
          {visibleWidgetIds.map((id) => (
            <Grid key={id} size={GRID_SIZE[WIDGET_BY_ID[id].size]}>
              {renderers[id]()}
            </Grid>
          ))}
        </Grid>
      )}

      <CustomizeDashboardDialog
        open={customizeOpen}
        layout={layout}
        onToggle={toggleVisible}
        onMove={move}
        onReset={resetToDefault}
        onClose={() => setCustomizeOpen(false)}
      />
    </Box>
  )
}

/** Ocultar montos es solo de esta vista (no se guarda): útil al enseñar la pantalla. */
function amountFormatters(hidden: boolean) {
  const masked = (format: (value: number) => string, mask = HIDDEN_AMOUNT) => (value: number) => (hidden ? mask : format(value))
  return {
    money: masked((value) => formatCurrencyIn(value, 'MXN')),
    compact: masked(formatCurrencyCompact, '••'),
    plain: masked(formatCurrency),
    inCurrency: (value: number, currency: string) => (hidden ? HIDDEN_AMOUNT : formatCurrencyIn(value, currency)),
  }
}

function AmountsVisibilityButton({ hidden, onToggle }: { hidden: boolean; onToggle: () => void }) {
  const { t } = useTranslation('dashboard')
  return (
    <CircleIconButton aria-label={t(hidden ? 'actions.showAmounts' : 'actions.hideAmounts')} onClick={onToggle}>
      {hidden ? <VisibilityOffIcon /> : <VisibilityIcon />}
    </CircleIconButton>
  )
}

interface RenderContext {
  dashboard: DashboardSummary
  summary: ReturnType<typeof spendingSummary>
  sevenDays: ReturnType<typeof lastDays>
  upcoming: UpcomingPayment[]
  today: string
  monthLabel: string
  format: ReturnType<typeof amountFormatters>
  t: ReturnType<typeof useTranslation>['t']
  navigate: ReturnType<typeof useNavigate>
}

/** Un renderer por widget (en vez de un switch gigante): cada uno decide solo su contenido. */
function buildRenderers(ctx: RenderContext): Record<WidgetId, () => ReactNode> {
  const { dashboard, summary, t, navigate } = ctx
  const { money, compact, plain } = ctx.format
  const categoryChart = (rows: DashboardSummary['expensesByCategory'], titleKey: string, emptyKey: string) => (
    <ChartCard
      title={t(titleKey)}
      renderChart={() => (
        <RankedBarChart data={rows.map((c) => ({ id: c.categoryId, label: c.categoryName, value: c.amount }))} formatValue={compact} emptyMessage={t(emptyKey)} />
      )}
      renderTable={() => <CategoryTable rows={rows} format={plain} categoryLabel={t('table.category')} amountLabel={t('table.amount')} />}
    />
  )

  return {
    monthHero: () => (
      <HeroSummaryCard
        label={t('hero.spentIn', { month: ctx.monthLabel })}
        amount={money(dashboard.expenseThisMonth)}
        caption={t('hero.expenseCount', { count: summary.monthCount })}
        stats={[
          { label: t('hero.income'), value: money(dashboard.incomeThisMonth) },
          { label: t('hero.balance'), value: money(dashboard.monthlyBalance) },
        ]}
      />
    ),
    todayStats: () => (
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1.5, height: '100%' }}>
        <StatTile icon={<TodayIcon />} label={t('today.today')} value={money(summary.today)} onClick={() => navigate('/transactions')} />
        <StatTile icon={<DateRangeIcon />} label={t('today.week')} value={money(summary.week)} />
        <StatTile
          icon={<SpeedIcon />}
          label={t('today.dailyAverage')}
          value={money(summary.dailyAverage)}
          caption={summary.elapsedDays > 0 ? t('today.elapsedDays', { count: summary.elapsedDays }) : undefined}
        />
      </Box>
    ),
    nextCardPayment: () => {
      const next = [...dashboard.upcomingPayments].sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0]
      return (
        <NextCardPaymentCard
          payment={next}
          today={ctx.today}
          amount={next ? money(next.expectedPayment) : ''}
          onOpen={(creditCardId) => navigate(`/credit-cards/${creditCardId}`)}
        />
      )
    },
    upcomingPayments: () => (
      <UpcomingPaymentsCard
        payments={ctx.upcoming}
        formatAmount={(payment) => ctx.format.inCurrency(payment.amount, payment.currency)}
        onOpen={(payment) => navigate(payment.kind === 'card' ? `/credit-cards/${payment.id}` : '/scheduled-charges')}
      />
    ),
    lastSevenDays: () => <LastDaysChart days={ctx.sevenDays} today={ctx.today} formatValue={money} />,
    recentTransactions: () => (
      <RecentMovementsCard transactions={dashboard.recentTransactions.slice(0, RECENT_LIMIT)} formatAmount={money} onSeeAll={() => navigate('/transactions')} />
    ),
    netWorth: () => <StatTile label={t('netWorth')} value={plain(dashboard.netWorth)} />,
    availableBalance: () => <StatTile label={t('availableBalance')} value={plain(dashboard.availableBalance)} onClick={() => navigate('/accounts')} />,
    creditCardDebt: () => <StatTile label={t('creditCardDebt')} value={plain(dashboard.creditCardDebt)} onClick={() => navigate('/credit-cards')} />,
    availableCredit: () => <StatTile label={t('availableCredit')} value={plain(dashboard.availableCredit)} />,
    incomeThisMonth: () => <StatTile label={t('monthSummary.incomeThisMonth')} value={plain(dashboard.incomeThisMonth)} />,
    expenseThisMonth: () => (
      <StatTile label={t('monthSummary.expenseThisMonth')} value={plain(dashboard.expenseThisMonth)} onClick={() => navigate('/transactions')} />
    ),
    monthlyBalance: () => (
      <StatTile
        label={t('monthSummary.monthlyBalance')}
        value={plain(dashboard.monthlyBalance)}
        tone={dashboard.monthlyBalance >= 0 ? 'positive' : 'negative'}
      />
    ),
    installments: () => (
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5, height: '100%' }}>
        <StatTile label={t('creditCards.activeMsiPlans')} value={String(dashboard.activeMsiPlansCount)} />
        <StatTile label={t('creditCards.monthlyInstallmentCommitment')} value={plain(dashboard.monthlyInstallmentCommitment)} />
      </Box>
    ),
    expensesByCategory: () => categoryChart(dashboard.expensesByCategory, 'monthSummary.expensesByCategory', 'monthSummary.noExpenses'),
    incomeByCategory: () => categoryChart(dashboard.incomeByCategory, 'monthSummary.incomeByCategory', 'monthSummary.noIncome'),
    netWorthEvolution: () => (
      <ChartCard
        title={t('trends.netWorthEvolution')}
        subtitle={t('trends.netWorthEvolutionSubtitle')}
        renderChart={() => <TrendLineChart data={dashboard.netWorthEvolution} formatValue={compact} ariaLabel={t('trends.netWorthEvolution')} />}
        renderTable={() => <MonthlyTable rows={dashboard.netWorthEvolution} format={plain} monthLabel={t('table.month')} amountLabel={t('table.amount')} />}
      />
    ),
    expenseEvolution: () => (
      <ChartCard
        title={t('trends.expenseEvolution')}
        subtitle={t('trends.expenseEvolutionSubtitle')}
        renderChart={() => <MonthlyBarChart data={dashboard.expenseEvolution} formatValue={compact} />}
        renderTable={() => <MonthlyTable rows={dashboard.expenseEvolution} format={plain} monthLabel={t('table.month')} amountLabel={t('table.amount')} />}
      />
    ),
  }
}

function AmountTable({ rows, label, amountLabel }: { rows: { key: string; label: string; amount: string }[]; label: string; amountLabel: string }) {
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{label}</TableCell>
            <TableCell align="right">{amountLabel}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.key}>
              <TableCell>{row.label}</TableCell>
              <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {row.amount}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

function CategoryTable({ rows, format, categoryLabel, amountLabel }: { rows: DashboardSummary['expensesByCategory']; format: (value: number) => string; categoryLabel: string; amountLabel: string }) {
  return <AmountTable rows={rows.map((row) => ({ key: row.categoryId, label: row.categoryName, amount: format(row.amount) }))} label={categoryLabel} amountLabel={amountLabel} />
}

function MonthlyTable({ rows, format, monthLabel, amountLabel }: { rows: DashboardSummary['netWorthEvolution']; format: (value: number) => string; monthLabel: string; amountLabel: string }) {
  return (
    <AmountTable
      rows={rows.map((row) => ({ key: row.month, label: capitalize(formatMonthLong(row.month)), amount: format(row.amount) }))}
      label={monthLabel}
      amountLabel={amountLabel}
    />
  )
}
