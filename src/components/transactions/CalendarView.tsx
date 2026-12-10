import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import AppCard from '../ui/AppCard'
import type { YearMonth } from '../ui/calendar'
import SpendingCalendar from './SpendingCalendar'
import type { MonthSpending } from './monthSpending'

interface CalendarViewProps {
  month: YearMonth
  onMonthChange: (month: YearMonth) => void
  spending: MonthSpending
  today: string
  selectedDay: string | null
  onSelectDay: (day: string) => void
  /** Lista del día elegido. */
  dayContent: ReactNode
}

/** Vista Calendario: el mes a la izquierda (arriba en móvil) y la lista del día elegido al lado (debajo). */
export default function CalendarView({ dayContent, selectedDay, ...calendar }: CalendarViewProps) {
  const { t } = useTranslation('transactions')
  return (
    <Grid container spacing={2} sx={{ alignItems: 'flex-start' }}>
      <Grid size={{ xs: 12, md: 7 }}>
        <SpendingCalendar selectedDay={selectedDay} {...calendar} />
      </Grid>
      <Grid size={{ xs: 12, md: 5 }}>
        {selectedDay ? (
          dayContent
        ) : (
          <AppCard>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('calendar.pickDay')}
            </Typography>
          </AppCard>
        )}
      </Grid>
    </Grid>
  )
}
