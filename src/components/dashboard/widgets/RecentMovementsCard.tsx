import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Typography from '@mui/material/Typography'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import PaymentsIcon from '@mui/icons-material/Payments'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'
import AppCard from '../../ui/AppCard'
import CategoryIconTile from '../../ui/CategoryIconTile'
import MovementRow, { type AmountTone } from '../../ui/MovementRow'
import { movementSubtitle } from '../../ui/movements'
import type { TransactionSummary } from '../../../api/dashboardApi'

interface RecentMovementsCardProps {
  transactions: TransactionSummary[]
  formatAmount: (value: number) => string
  onSeeAll: () => void
}

const TYPE_ICON: Record<string, ReactNode> = {
  INCOME: <ArrowDownwardIcon />,
  REFUND: <ArrowDownwardIcon />,
  EXPENSE: <ShoppingBagIcon />,
  CREDIT_CARD_PURCHASE: <CreditCardIcon />,
  CREDIT_CARD_PAYMENT: <PaymentsIcon />,
  TRANSFER: <SwapHorizIcon />,
}

const INCOME_TYPES = new Set(['INCOME', 'REFUND'])
const EXPENSE_TYPES = new Set(['EXPENSE', 'CREDIT_CARD_PURCHASE'])

const amountTone = (type: string): AmountTone => (INCOME_TYPES.has(type) ? 'income' : 'default')

function signed(type: string, text: string): string {
  if (INCOME_TYPES.has(type)) return `+${text}`
  return EXPENSE_TYPES.has(type) ? `-${text}` : text
}

/**
 * Últimos movimientos como filas del rediseño. El resumen del dashboard no
 * trae categoría: el color del cuadro sale del tipo de movimiento.
 */
export default function RecentMovementsCard({ transactions, formatAmount, onSeeAll }: RecentMovementsCardProps) {
  const { t } = useTranslation('dashboard')

  return (
    <AppCard
      title={t('recentTransactions.heading')}
      action={
        <Typography component="button" variant="body2" onClick={onSeeAll} sx={{ all: 'unset', cursor: 'pointer', color: 'primary.main', fontWeight: 600 }}>
          {t('recentTransactions.seeAll')}
        </Typography>
      }
      sx={{ height: '100%' }}
    >
      {transactions.length === 0 ? (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('recentTransactions.empty')}
        </Typography>
      ) : (
        transactions.map((transaction) => {
          const typeLabel = t(`transactionTypes.${transaction.type}`, { defaultValue: transaction.type })
          return (
            <MovementRow
              key={transaction.id}
              icon={<CategoryIconTile id={transaction.type} icon={TYPE_ICON[transaction.type] ?? <ReceiptLongIcon />} />}
              title={transaction.description ?? transaction.merchant ?? typeLabel}
              subtitle={movementSubtitle({ date: transaction.date, method: typeLabel })}
              amount={signed(transaction.type, formatAmount(transaction.amount))}
              amountTone={amountTone(transaction.type)}
            />
          )
        })
      )}
    </AppCard>
  )
}
