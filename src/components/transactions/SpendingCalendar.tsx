import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { alpha, type Theme } from '@mui/material/styles'
import AppCard from '../ui/AppCard'
import MonthSwitcher from '../ui/MonthSwitcher'
import { monthGrid, type YearMonth } from '../ui/calendar'
import { formatDayLong, formatMoney, formatMoneyShort } from '../dataviz/format'
import { spendingIntensity, type MonthSpending, type SpendingIntensity } from './monthSpending'

interface SpendingCalendarProps {
  month: YearMonth
  onMonthChange: (month: YearMonth) => void
  spending: MonthSpending
  /** "YYYY-MM-DD" */
  today: string
  selectedDay: string | null
  onSelectDay: (day: string) => void
}

/** Opacidad del violeta por nivel de intensidad (0 = sin gasto, sin fondo). */
const INTENSITY_ALPHA: Record<SpendingIntensity, number> = { 0: 0, 1: 0.1, 2: 0.18, 3: 0.28, 4: 0.4 }

function cellColors(theme: Theme, intensity: SpendingIntensity, isToday: boolean) {
  if (isToday) return { bgcolor: theme.palette.primary.main, color: theme.palette.primary.contrastText }
  return { bgcolor: alpha(theme.palette.primary.main, INTENSITY_ALPHA[intensity]), color: theme.palette.text.primary }
}

/**
 * Calendario del mes (lunes primero) con el gasto de cada día: los días con
 * gasto se pintan de violeta más intenso según el monto y hoy va relleno.
 * Tocar un día lo selecciona para ver su lista debajo.
 */
export default function SpendingCalendar({ month, onMonthChange, spending, today, selectedDay, onSelectDay }: SpendingCalendarProps) {
  const { t } = useTranslation('transactions')
  const weekdays = t('calendar.weekdays').split(',')

  return (
    <AppCard>
      <MonthSwitcher value={month} onChange={onMonthChange} />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: { xs: 0.5, sm: 1 }, mt: 2 }}>
        {weekdays.map((weekday, index) => (
          <Typography key={index} variant="caption" aria-hidden sx={{ textAlign: 'center', color: 'text.secondary', fontWeight: 600 }}>
            {weekday}
          </Typography>
        ))}
        {monthGrid(month)
          .flat()
          .map((cell, index) => {
            if (!cell) return <Box key={`empty-${index}`} />
            const amount = spending.byDay.get(cell.date) ?? 0
            const isToday = cell.date === today
            const selected = cell.date === selectedDay
            return (
              <ButtonBase
                key={cell.date}
                aria-pressed={selected}
                aria-label={amount > 0 ? `${formatDayLong(cell.date)}: ${formatMoney(amount)}` : formatDayLong(cell.date)}
                onClick={() => onSelectDay(cell.date)}
                sx={(theme) => ({
                  ...cellColors(theme, spendingIntensity(amount, spending.max), isToday),
                  flexDirection: 'column',
                  minHeight: { xs: 48, sm: 60 },
                  borderRadius: '14px',
                  outline: selected ? `2px solid ${theme.palette.primary.main}` : 'none',
                  outlineOffset: 1,
                })}
              >
                <Typography component="span" variant="body2" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
                  {cell.day}
                </Typography>
                {amount > 0 && (
                  <Typography
                    component="span"
                    sx={{ fontSize: { xs: '0.625rem', sm: '0.75rem' }, fontWeight: 600, fontVariantNumeric: 'tabular-nums', lineHeight: 1.2 }}
                  >
                    {formatMoneyShort(amount)}
                  </Typography>
                )}
              </ButtonBase>
            )
          })}
      </Box>
      <Divider sx={{ my: 2 }} />
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-end', gap: 2 }}>
        <Box>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('calendar.monthTotal')}
          </Typography>
          <Typography variant="amount" component="p" sx={{ fontWeight: 700, fontSize: '1.125rem' }}>
            {formatMoney(spending.total)}
          </Typography>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('calendar.daysWithSpending')}
          </Typography>
          <Typography variant="amount" component="p" sx={{ fontWeight: 700, fontSize: '1.125rem' }}>
            {spending.daysWithSpending}
          </Typography>
        </Box>
      </Stack>
    </AppCard>
  )
}
