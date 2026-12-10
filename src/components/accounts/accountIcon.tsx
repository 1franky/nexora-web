import type { ReactNode } from 'react'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import ElderlyIcon from '@mui/icons-material/Elderly'
import SavingsIcon from '@mui/icons-material/Savings'
import ShieldIcon from '@mui/icons-material/Shield'
import type { AccountType } from '../../api/accountsApi'

const TYPE_ICON: Record<AccountType, ReactNode> = {
  DEBIT: <AccountBalanceIcon />,
  SAVINGS: <SavingsIcon />,
  CREDIT_CARD: <CreditCardIcon />,
  AFORE: <ElderlyIcon />,
  PPR: <ShieldIcon />,
}

/** El API no guarda ícono de cuenta: sale del tipo (el color, del id de la cuenta). */
export function accountIcon(type: AccountType): ReactNode {
  return TYPE_ICON[type]
}
