import type { MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { Transaction } from '../../api/transactionsApi'
import AppCard from '../ui/AppCard'
import CategoryIconTile from '../ui/CategoryIconTile'
import MovementRow from '../ui/MovementRow'
import { movementIcon } from '../ui/movementIcon'
import { movementSubtitle } from '../ui/movements'
import { formatDayLong, formatMoney } from '../dataviz/format'
import { isSpending, sum } from '../dashboard/homeMetrics'
import ScheduledBadge from '../scheduledCharges/ScheduledBadge'

/** Nombres y moneda que la fila necesita y el movimiento solo trae como ids. */
export interface MovementLookups {
  categoryName: (id: string) => string | undefined
  accountName: (id: string) => string | undefined
  currencyOf: (accountId: string) => string
}

interface DayMovementsCardProps {
  /** "YYYY-MM-DD" */
  date: string
  today: string
  transactions: readonly Transaction[]
  lookups: MovementLookups
  /** Si el movimiento admite editar o borrar, la fila abre las acciones. */
  canAct: (transaction: Transaction) => boolean
  onAct: (transaction: Transaction, anchor: HTMLElement) => void
}

/** Transferencias y pagos de tarjeta: de qué cuenta a cuál, según el lado del movimiento. */
function methodOf(transaction: Transaction, lookups: MovementLookups): string | undefined {
  const account = lookups.accountName(transaction.accountId)
  const counter = transaction.counterAccountId ? lookups.accountName(transaction.counterAccountId) : undefined
  if (!counter) return account
  return transaction.balanceEffect < 0 ? `${account} → ${counter}` : `${counter} → ${account}`
}

/**
 * Un día de movimientos: encabezado con el día y su gasto total en violeta,
 * y una fila por movimiento (color del cuadro por categoría; sin categoría,
 * por tipo). El API no da la hora del movimiento, así que el subtítulo es
 * `fecha · categoría · cuenta`.
 */
export default function DayMovementsCard({ date, today, transactions, lookups, canAct, onAct }: DayMovementsCardProps) {
  const { t } = useTranslation('transactions')
  const total = sum(transactions.filter(isSpending).map((transaction) => transaction.amount))

  return (
    <AppCard>
      {/* Encabezado propio (no el título de AppCard): día y total centrados en vertical, haya o no la línea «Hoy». */}
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 1 }}>
        <Box sx={{ minWidth: 0 }}>
          {date === today && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('day.today')}
            </Typography>
          )}
          <Typography variant="subtitle1" component="h3">
            {formatDayLong(date)}
          </Typography>
        </Box>
        <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('day.total')}
          </Typography>
          <Typography variant="amount" component="p" sx={{ color: 'primary.main', fontWeight: 700, fontSize: '1.125rem' }}>
            {formatMoney(total)}
          </Typography>
        </Box>
      </Stack>
      {transactions.length === 0 ? (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('day.empty')}
        </Typography>
      ) : (
        transactions.map((transaction) => {
          const typeLabel = t(`types.${transaction.type}`)
          const category = transaction.categoryId ? lookups.categoryName(transaction.categoryId) : undefined
          const title = transaction.description || transaction.merchant || category || typeLabel
          const amount = formatMoney(Math.abs(transaction.balanceEffect), lookups.currencyOf(transaction.accountId))
          return (
            <MovementRow
              key={transaction.id}
              icon={<CategoryIconTile id={transaction.categoryId ?? transaction.type} icon={movementIcon(transaction.type)} />}
              title={title}
              badge={transaction.scheduledChargeId ? <ScheduledBadge /> : undefined}
              subtitle={movementSubtitle({
                date: transaction.date,
                method: [category === title ? undefined : category, methodOf(transaction, lookups)].filter(Boolean).join(' · '),
              })}
              amount={transaction.balanceEffect >= 0 ? `+${amount}` : `-${amount}`}
              amountTone={transaction.balanceEffect >= 0 ? 'income' : 'default'}
              onClick={canAct(transaction) ? (event: MouseEvent<HTMLElement>) => onAct(transaction, event.currentTarget) : undefined}
            />
          )
        })
      )}
    </AppCard>
  )
}
