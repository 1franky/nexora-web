import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import InputAdornment from '@mui/material/InputAdornment'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import SearchIcon from '@mui/icons-material/Search'
import type { Transaction } from '../../api/transactionsApi'
import EmptyState from '../ui/EmptyState'
import MonthSwitcher from '../ui/MonthSwitcher'
import type { YearMonth } from '../ui/calendar'
import { groupByDay, matchesSearch } from '../ui/movements'
import type { MovementLookups } from './DayMovementsCard'

interface MovementsListViewProps {
  month: YearMonth
  onMonthChange: (month: YearMonth) => void
  /** Movimientos del mes. */
  transactions: readonly Transaction[]
  lookups: MovementLookups
  renderDay: (date: string, items: readonly Transaction[]) => ReactNode
}

/** Vista Día: mes, búsqueda y los movimientos agrupados por día (más reciente primero). */
export default function MovementsListView({ month, onMonthChange, transactions, lookups, renderDay }: MovementsListViewProps) {
  const { t } = useTranslation('transactions')
  const [search, setSearch] = useState('')
  const groups = useMemo(
    () =>
      groupByDay(
        transactions.filter((tx) =>
          matchesSearch(
            [tx.description, tx.merchant, tx.reference, tx.categoryId && lookups.categoryName(tx.categoryId), lookups.accountName(tx.accountId)],
            search,
          ),
        ),
      ),
    [transactions, search, lookups],
  )

  return (
    // Filas también en escritorio, con ancho máximo: se leen mejor que una tabla de 7 columnas.
    <Stack sx={{ gap: 2, maxWidth: 880 }}>
      <MonthSwitcher value={month} onChange={onMonthChange} />
      <TextField
        size="small"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={t('search')}
        slotProps={{
          htmlInput: { 'aria-label': t('search') },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />
      {groups.length === 0 ? (
        <EmptyState title={search ? t('noResults') : t('emptyMonth')} />
      ) : (
        groups.map((group) => renderDay(group.date, group.items))
      )}
    </Stack>
  )
}
