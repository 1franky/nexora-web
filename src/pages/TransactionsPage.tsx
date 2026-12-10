import { useMemo, useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import ViewListIcon from '@mui/icons-material/ViewList'
import { listAccounts } from '../api/accountsApi'
import { listCategories } from '../api/categoriesApi'
import { listTransactions, type Transaction } from '../api/transactionsApi'
import { formatMoney } from '../components/dataviz/format'
import EditTransactionDialog from '../components/transactions/EditTransactionDialog'
import TransactionFormDialog from '../components/transactions/TransactionFormDialog'
import DayMovementsCard from '../components/transactions/DayMovementsCard'
import { useMovementLookups } from '../components/transactions/useMovementLookups'
import MovementsListView from '../components/transactions/MovementsListView'
import CalendarView from '../components/transactions/CalendarView'
import DeleteTransactionDialog from '../components/transactions/DeleteTransactionDialog'
import TransactionActionsMenu, { type ActionsTarget } from '../components/transactions/TransactionActionsMenu'
import { canDelete } from '../components/transactions/transactionActions'
import { monthSpending } from '../components/transactions/monthSpending'
import ScheduledChargesSection from '../components/scheduledCharges/ScheduledChargesSection'
import { isEligibleAccount } from '../components/scheduledCharges/schedule'
import FilterChips from '../components/ui/FilterChips'
import PageHeader from '../components/ui/PageHeader'
import PillButton from '../components/ui/PillButton'
import SegmentedControl from '../components/ui/SegmentedControl'
import { localTodayIso, monthKey, type YearMonth } from '../components/ui/calendar'

type View = 'calendar' | 'list'

/** Cuentas de retiro: no admiten cargos programados. */
const NO_SCHEDULED_CHARGES = new Set(['AFORE', 'PPR'])

const monthOf = (iso: string): YearMonth => ({ year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) })

export default function TransactionsPage() {
  const { t } = useTranslation('transactions')
  const [searchParams, setSearchParams] = useSearchParams()
  const today = localTodayIso()
  const [view, setView] = useState<View>('calendar')
  const [month, setMonth] = useState<YearMonth>(() => monthOf(today))
  const [selectedDay, setSelectedDay] = useState<string | null>(today)
  const [newOpen, setNewOpen] = useState(false)
  const [actionsFor, setActionsFor] = useState<ActionsTarget | null>(null)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null)

  const { data: accounts, isLoading: accountsLoading, isError: accountsError } = useQuery({
    queryKey: ['accounts'],
    queryFn: listAccounts,
  })
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: listCategories })

  // "" = todas las cuentas (default); si la URL trae un accountId que ya no existe, se ignora.
  const accountIdFromUrl = searchParams.get('accountId')
  const accountId = accountIdFromUrl && accounts?.some((a) => a.id === accountIdFromUrl) ? accountIdFromUrl : ''
  const selectedAccount = accounts?.find((a) => a.id === accountId)

  const { data: transactions, isLoading: transactionsLoading, isError: transactionsError } = useQuery({
    queryKey: ['transactions', accountId || undefined],
    queryFn: () => listTransactions(accountId || undefined),
    enabled: Boolean(accounts),
  })

  const lookups = useMovementLookups(categories, accounts)
  const activeAccounts = useMemo(() => (accounts ?? []).filter((a) => a.status === 'ACTIVE'), [accounts])

  const spending = useMemo(() => monthSpending(transactions ?? [], month), [transactions, month])
  const ofMonth = useMemo(() => (transactions ?? []).filter((tx) => tx.date.startsWith(monthKey(month))), [transactions, month])

  if (accountsLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (accountsError) {
    return <Alert severity="error">{t('common:errors.generic')}</Alert>
  }

  if (!accounts || accounts.length === 0) {
    return (
      <Box>
        <PageHeader title={t('heading')} />
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('needsAccount')}{' '}
            <Link component={RouterLink} to="/accounts">
              {t('createAccountLink')}
            </Link>
          </Typography>
        </Box>
      </Box>
    )
  }

  const changeMonth = (next: YearMonth) => {
    setMonth(next)
    setSelectedDay(today.startsWith(monthKey(next)) ? today : null)
  }

  const dayCard = (date: string, items: readonly Transaction[]) => (
    <DayMovementsCard
      key={date}
      date={date}
      today={today}
      transactions={items}
      lookups={lookups}
      canAct={(transaction) => canDelete(transaction.type)}
      onAct={(transaction, anchor) => setActionsFor({ transaction, anchor })}
    />
  )

  return (
    <Box>
      <PageHeader
        title={t('heading')}
        overline={selectedAccount && `${selectedAccount.name} · ${formatMoney(selectedAccount.balance, selectedAccount.currency)}`}
        actions={
          // Además del FAB global: este propone la cuenta elegida en los filtros.
          <PillButton startIcon={<AddIcon />} onClick={() => setNewOpen(true)} disabled={activeAccounts.length === 0} aria-label={t('newTransaction')}>
            {/* En móvil el título no cabe junto al texto completo. */}
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
              {t('newTransaction')}
            </Box>
            <Box component="span" sx={{ display: { sm: 'none' } }}>
              {t('newTransactionShort')}
            </Box>
          </PillButton>
        }
      />

      <Stack sx={{ gap: 2, mb: 3 }}>
        <Box sx={{ maxWidth: { md: 420 } }}>
          <SegmentedControl<View>
            aria-label={t('views.label')}
            value={view}
            onChange={setView}
            options={[
              { value: 'calendar', label: t('views.calendar'), icon: <CalendarMonthIcon fontSize="small" /> },
              { value: 'list', label: t('views.list'), icon: <ViewListIcon fontSize="small" /> },
            ]}
          />
        </Box>
        {accounts.length > 1 && (
          <FilterChips
            aria-label={t('accountSelectorLabel')}
            value={accountId}
            onChange={(value) => setSearchParams(value ? { accountId: value } : {})}
            options={[{ value: '', label: t('allAccounts') }, ...accounts.map((account) => ({ value: account.id, label: account.name }))]}
          />
        )}
      </Stack>

      {/* Con una cuenta elegida, esta página hace de «detalle de la cuenta» (es a donde lleva la tarjeta en Cuentas). */}
      {selectedAccount && !NO_SCHEDULED_CHARGES.has(selectedAccount.type) && (
        <Box sx={{ mb: 3 }}>
          <ScheduledChargesSection accountId={selectedAccount.id} canCreate={isEligibleAccount(selectedAccount)} />
        </Box>
      )}

      {transactionsLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {transactionsError && <Alert severity="error">{t('loadError')}</Alert>}

      {transactions && view === 'calendar' && (
        <CalendarView
          month={month}
          onMonthChange={changeMonth}
          spending={spending}
          today={today}
          selectedDay={selectedDay}
          onSelectDay={setSelectedDay}
          dayContent={selectedDay && dayCard(selectedDay, ofMonth.filter((tx) => tx.date.startsWith(selectedDay)))}
        />
      )}

      {transactions && view === 'list' && (
        <MovementsListView month={month} onMonthChange={changeMonth} transactions={ofMonth} lookups={lookups} renderDay={dayCard} />
      )}

      <TransactionActionsMenu
        target={actionsFor}
        onClose={() => setActionsFor(null)}
        onEdit={setEditingTransaction}
        onDelete={setDeletingTransaction}
      />

      <TransactionFormDialog open={newOpen} accounts={activeAccounts} defaultAccountId={accountId || undefined} onClose={() => setNewOpen(false)} />

      <EditTransactionDialog transaction={editingTransaction} onClose={() => setEditingTransaction(null)} />

      <DeleteTransactionDialog transaction={deletingTransaction} onClose={() => setDeletingTransaction(null)} />
    </Box>
  )
}
