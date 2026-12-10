import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { Transaction } from '../../api/transactionsApi'
import DayMovementsCard, { type MovementLookups } from '../transactions/DayMovementsCard'
import EmptyState from '../ui/EmptyState'
import { groupByDay } from '../ui/movements'

interface RangeMovementsProps {
  /** Movimientos del rango, ya filtrados por cuenta y tipo. */
  transactions: readonly Transaction[]
  lookups: MovementLookups
  today: string
}

/** Movimientos del rango, agrupados por día con las filas del rediseño (solo lectura). */
export default function RangeMovements({ transactions, lookups, today }: RangeMovementsProps) {
  const { t } = useTranslation('reports')
  const groups = useMemo(() => groupByDay(transactions), [transactions])

  return (
    <Stack sx={{ gap: 2 }}>
      <Typography variant="h6" component="h2">
        {t('movements.heading', { count: transactions.length })}
      </Typography>
      {groups.length === 0 ? (
        <EmptyState title={t('movements.empty')} />
      ) : (
        groups.map((group) => <DayMovementsCard key={group.date} date={group.date} today={today} transactions={group.items} lookups={lookups} />)
      )}
    </Stack>
  )
}
