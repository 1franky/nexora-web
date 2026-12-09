import { useMemo, useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import ViewListIcon from '@mui/icons-material/ViewList'
import { listAccounts } from '../api/accountsApi'
import { listCategories } from '../api/categoriesApi'
import { deleteTransaction, listTransactions, type Transaction } from '../api/transactionsApi'
import { getApiErrorMessage } from '../api/apiError'
import { formatMoney } from '../components/dataviz/format'
import ConfirmDialog from '../components/common/ConfirmDialog'
import EditTransactionDialog from '../components/transactions/EditTransactionDialog'
import DayMovementsCard, { type MovementLookups } from '../components/transactions/DayMovementsCard'
import MovementsListView from '../components/transactions/MovementsListView'
import SpendingCalendar from '../components/transactions/SpendingCalendar'
import TransactionActionsMenu, { type ActionsTarget } from '../components/transactions/TransactionActionsMenu'
import { canDelete } from '../components/transactions/transactionActions'
import { monthSpending } from '../components/transactions/monthSpending'
import ScheduledChargesSection from '../components/scheduledCharges/ScheduledChargesSection'
import { isEligibleAccount } from '../components/scheduledCharges/schedule'
import AppCard from '../components/ui/AppCard'
import FilterChips from '../components/ui/FilterChips'
import PageHeader from '../components/ui/PageHeader'
import SegmentedControl from '../components/ui/SegmentedControl'
import { localTodayIso, monthKey, type YearMonth } from '../components/ui/calendar'

type View = 'calendar' | 'list'

const monthOf = (iso: string): YearMonth => ({ year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) })

export default function TransactionsPage() {
  const { t } = useTranslation('transactions')
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const today = localTodayIso()
  const [view, setView] = useState<View>('calendar')
  const [month, setMonth] = useState<YearMonth>(() => monthOf(today))
  const [selectedDay, setSelectedDay] = useState<string | null>(today)
  const [actionsFor, setActionsFor] = useState<ActionsTarget | null>(null)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const deleteMutation = useMutation({
    mutationFn: deleteTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      setDeletingTransaction(null)
    },
    onError: (err) => setDeleteError(getApiErrorMessage(err, t('common:errors.generic'))),
  })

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

  const lookups = useMemo<MovementLookups>(() => {
    const categoryNames = new Map((categories ?? []).map((c) => [c.id, c.name]))
    const accountsById = new Map((accounts ?? []).map((a) => [a.id, a]))
    return {
      categoryName: (id) => categoryNames.get(id),
      accountName: (id) => accountsById.get(id)?.name,
      currencyOf: (id) => accountsById.get(id)?.currency ?? 'MXN',
    }
  }, [categories, accounts])

  const spending = useMemo(() => monthSpending(transactions ?? [], month), [transactions, month])
  const ofMonth = useMemo(() => (transactions ?? []).filter((tx) => tx.date.startsWith(monthKey(month))), [transactions, month])
  const dayTransactions = selectedDay ? ofMonth.filter((tx) => tx.date.startsWith(selectedDay)) : []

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
      {selectedAccount && selectedAccount.type !== 'AFORE' && selectedAccount.type !== 'PPR' && (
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
        <Grid container spacing={2} sx={{ alignItems: 'flex-start' }}>
          <Grid size={{ xs: 12, md: 7 }}>
            <SpendingCalendar
              month={month}
              onMonthChange={changeMonth}
              spending={spending}
              today={today}
              selectedDay={selectedDay}
              onSelectDay={setSelectedDay}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            {selectedDay ? (
              dayCard(selectedDay, dayTransactions)
            ) : (
              <AppCard>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {t('calendar.pickDay')}
                </Typography>
              </AppCard>
            )}
          </Grid>
        </Grid>
      )}

      {transactions && view === 'list' && (
        <MovementsListView month={month} onMonthChange={changeMonth} transactions={ofMonth} lookups={lookups} renderDay={dayCard} />
      )}

      <TransactionActionsMenu
        target={actionsFor}
        onClose={() => setActionsFor(null)}
        onEdit={setEditingTransaction}
        onDelete={(transaction) => {
          setDeleteError(null)
          setDeletingTransaction(transaction)
        }}
      />

      <EditTransactionDialog transaction={editingTransaction} onClose={() => setEditingTransaction(null)} />

      <ConfirmDialog
        open={deletingTransaction !== null}
        title={t('deleteDialog.title')}
        description={t('deleteDialog.description', {
          description: deletingTransaction?.description || deletingTransaction?.merchant || t(`types.${deletingTransaction?.type}`),
        })}
        error={deleteError}
        loading={deleteMutation.isPending}
        onCancel={() => setDeletingTransaction(null)}
        onConfirm={() => deletingTransaction && deleteMutation.mutate(deletingTransaction.id)}
      />
    </Box>
  )
}
