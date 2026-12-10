import { useTranslation } from 'react-i18next'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import type { Account } from '../../api/accountsApi'
import type { TransactionType } from '../../api/transactionsApi'
import AppCard from '../ui/AppCard'
import FilterChips from '../ui/FilterChips'
import type { DateRange } from './range'

const TRANSACTION_TYPES: TransactionType[] = [
  'INCOME',
  'EXPENSE',
  'TRANSFER',
  'CREDIT_CARD_PURCHASE',
  'CREDIT_CARD_PAYMENT',
  'REFUND',
  'ADJUSTMENT',
]

interface ReportFiltersProps {
  range: DateRange
  onRangeChange: (range: DateRange) => void
  accounts: readonly Account[]
  accountId: string
  onAccountChange: (accountId: string) => void
  type: TransactionType | ''
  onTypeChange: (type: TransactionType | '') => void
}

/** Afinar Métricas: rango libre de fechas, cuenta y tipo de movimiento (los mismos filtros que tenía Reportes). */
export default function ReportFilters({ range, onRangeChange, accounts, accountId, onAccountChange, type, onTypeChange }: ReportFiltersProps) {
  const { t } = useTranslation('reports')
  const label = (text: string) => (
    <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
      {text}
    </Typography>
  )

  return (
    <AppCard>
      <Stack sx={{ gap: 2 }}>
        <Stack direction="row" sx={{ gap: 2, flexWrap: 'wrap' }}>
          <TextField
            type="date"
            size="small"
            label={t('filters.from')}
            value={range.from}
            onChange={(event) => onRangeChange({ ...range, from: event.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            type="date"
            size="small"
            label={t('filters.to')}
            value={range.to}
            onChange={(event) => onRangeChange({ ...range, to: event.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Stack>
        <Stack sx={{ gap: 1 }}>
          {label(t('filters.account'))}
          <FilterChips
            aria-label={t('filters.account')}
            value={accountId}
            onChange={onAccountChange}
            options={[{ value: '', label: t('filters.allAccounts') }, ...accounts.map((account) => ({ value: account.id, label: account.name }))]}
          />
        </Stack>
        <Stack sx={{ gap: 1 }}>
          {label(t('filters.type'))}
          <FilterChips<TransactionType | ''>
            aria-label={t('filters.type')}
            value={type}
            onChange={onTypeChange}
            options={[{ value: '', label: t('filters.allTypes') }, ...TRANSACTION_TYPES.map((value) => ({ value, label: t(`types.${value}`) }))]}
          />
        </Stack>
      </Stack>
    </AppCard>
  )
}
