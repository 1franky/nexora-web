import type { ReactNode } from 'react'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import PaymentsIcon from '@mui/icons-material/Payments'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'

const TYPE_ICON: Record<string, ReactNode> = {
  INCOME: <ArrowDownwardIcon />,
  REFUND: <ArrowDownwardIcon />,
  EXPENSE: <ShoppingBagIcon />,
  CREDIT_CARD_PURCHASE: <CreditCardIcon />,
  CREDIT_CARD_PAYMENT: <PaymentsIcon />,
  TRANSFER: <SwapHorizIcon />,
}

/** Las categorías no traen ícono en el API: el ícono sale del tipo de movimiento (el color, de la categoría). */
export function movementIcon(type: string): ReactNode {
  return TYPE_ICON[type] ?? <ReceiptLongIcon />
}
