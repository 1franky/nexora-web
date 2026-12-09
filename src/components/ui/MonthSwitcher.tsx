import { useTranslation } from 'react-i18next'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import CircleIconButton from './CircleIconButton'
import { shiftMonth, type YearMonth } from './calendar'

interface MonthSwitcherProps {
  value: YearMonth
  onChange: (value: YearMonth) => void
}

const monthName = new Intl.DateTimeFormat('es-MX', { month: 'long' })

/** `‹  Diciembre 2026  ›` con botones circulares grises. */
export default function MonthSwitcher({ value, onChange }: MonthSwitcherProps) {
  const { t } = useTranslation('common')
  const name = monthName.format(new Date(value.year, value.month - 1, 1))

  return (
    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
      <CircleIconButton tone="muted" aria-label={t('ui.previousMonth')} onClick={() => onChange(shiftMonth(value, -1))}>
        <ChevronLeftIcon />
      </CircleIconButton>
      <Typography variant="h6" component="p" aria-live="polite">
        {name.charAt(0).toUpperCase() + name.slice(1)}{' '}
        <Typography component="span" variant="inherit" sx={{ color: 'text.secondary', fontWeight: 500 }}>
          {value.year}
        </Typography>
      </Typography>
      <CircleIconButton tone="muted" aria-label={t('ui.nextMonth')} onClick={() => onChange(shiftMonth(value, 1))}>
        <ChevronRightIcon />
      </CircleIconButton>
    </Stack>
  )
}
