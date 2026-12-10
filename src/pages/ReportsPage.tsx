import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import TuneIcon from '@mui/icons-material/Tune'
import { listAccounts } from '../api/accountsApi'
import { listCategories } from '../api/categoriesApi'
import { getReport } from '../api/reportsApi'
import type { TransactionType } from '../api/transactionsApi'
import { formatDateWithYear } from '../components/dataviz/format'
import MetricsOverview from '../components/reports/MetricsOverview'
import RangeMovements from '../components/reports/RangeMovements'
import ReportFilters from '../components/reports/ReportFilters'
import { inRange } from '../components/reports/monthMetrics'
import { isValidRange, monthRange, previousRange, wholeMonthOf, type DateRange } from '../components/reports/range'
import { useReportMetrics } from '../components/reports/useReportMetrics'
import { useMovementLookups } from '../components/transactions/useMovementLookups'
import MonthSwitcher from '../components/ui/MonthSwitcher'
import PageHeader from '../components/ui/PageHeader'
import PillButton from '../components/ui/PillButton'
import { localTodayIso, shiftMonth, type YearMonth } from '../components/ui/calendar'

/** Meses de la tendencia, terminando en el mes de la fecha final. */
const TREND_MONTHS = 6

const monthOf = (iso: string): YearMonth => ({ year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) })

/**
 * Métricas: el MonthSwitcher es el atajo (fija el rango a ese mes) y los
 * filtros plegables afinan rango libre, cuenta y tipo, como en Reportes.
 * Tiles, balance, dona y lista siguen el rango efectivo.
 */
export default function ReportsPage() {
  const { t } = useTranslation('reports')
  const today = localTodayIso()
  const [range, setRange] = useState<DateRange>(() => monthRange(monthOf(today)))
  const [accountId, setAccountId] = useState('')
  const [type, setType] = useState<TransactionType | ''>('')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const valid = isValidRange(range)
  const trendMonths = useMemo(() => {
    const last = monthOf(valid ? range.to : today)
    return Array.from({ length: TREND_MONTHS }, (_, index) => shiftMonth(last, index - TREND_MONTHS + 1))
  }, [valid, range.to, today])
  // Una sola consulta: el rango, el periodo anterior (variación) y los meses de la tendencia.
  // Con el rango a medio escribir no se calcula (previousRange necesita dos fechas) ni se consulta.
  const fetchFrom = valid ? [previousRange(range).from, monthRange(trendMonths[0]).from].sort()[0] : ''

  const { data: accounts } = useQuery({ queryKey: ['accounts'], queryFn: listAccounts })
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: ['reports', fetchFrom, range.to, accountId, type],
    queryFn: () => getReport({ from: fetchFrom, to: range.to, accountId: accountId || undefined, type: type || undefined }),
    enabled: valid,
    placeholderData: keepPreviousData,
  })

  const transactions = useMemo(() => data?.transactions ?? [], [data])
  const metrics = useReportMetrics(transactions, valid ? range : monthRange(monthOf(today)), today, trendMonths)
  const lookups = useMovementLookups(categories, accounts)
  const inRangeTransactions = useMemo(() => transactions.filter((tx) => inRange(tx, range)), [transactions, range])
  const isMonth = wholeMonthOf(range) !== null
  const activeFilters = Number(!isMonth) + Number(accountId !== '') + Number(type !== '')

  return (
    <Box>
      <PageHeader
        title={t('title')}
        actions={
          <PillButton tone="tonal" startIcon={<TuneIcon />} onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen}>
            {activeFilters > 0 ? t('filters.toggleCount', { count: activeFilters }) : t('filters.toggle')}
          </PillButton>
        }
      />
      <Stack sx={{ gap: 2, mb: 3 }}>
        <Box sx={{ maxWidth: { md: 520 } }}>
          <MonthSwitcher value={monthOf(range.from || today)} onChange={(month) => setRange(monthRange(month))} />
        </Box>
        {!isMonth && valid && (
          <Box>
            <Chip
              label={t('filters.rangeChip', { from: formatDateWithYear(range.from), to: formatDateWithYear(range.to) })}
              onDelete={() => setRange(monthRange(monthOf(range.from)))}
            />
          </Box>
        )}
        {filtersOpen && (
          <ReportFilters
            range={range}
            onRangeChange={setRange}
            accounts={accounts ?? []}
            accountId={accountId}
            onAccountChange={setAccountId}
            type={type}
            onTypeChange={setType}
          />
        )}
      </Stack>

      {!valid && <Alert severity="warning">{t('invalidRange')}</Alert>}

      {valid && isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {valid && isError && <Alert severity="error">{t('common:errors.generic')}</Alert>}

      {valid && data && (
        <Stack sx={{ gap: 3, opacity: isFetching ? 0.6 : 1, transition: 'opacity 0.15s ease' }}>
          <MetricsOverview metrics={metrics} range={range} categories={categories ?? []} accounts={accounts ?? []} />
          <Box sx={{ maxWidth: 880 }}>
            <RangeMovements transactions={inRangeTransactions} lookups={lookups} today={today} />
          </Box>
        </Stack>
      )}
    </Box>
  )
}
