import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import ChartCard from '../../dataviz/ChartCard'
import { formatDateShort } from '../../dataviz/format'
import { mondayIndexOf } from '../../ui/calendar'

interface LastDaysChartProps {
  days: { date: string; amount: number }[]
  today: string
  formatValue: (value: number) => string
}

const DAY_INITIALS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const BAR_AREA = 120

/** Barras violeta tenue por día; hoy en violeta sólido con su monto encima. */
export default function LastDaysChart({ days, today, formatValue }: LastDaysChartProps) {
  const { t } = useTranslation('dashboard')
  const max = Math.max(...days.map((day) => day.amount), 0)

  return (
    <ChartCard
      title={t('lastSevenDays.title')}
      subtitle={t('lastSevenDays.subtitle')}
      renderChart={() => (
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1.5, pt: 3 }} aria-hidden>
          {days.map((day) => {
            const isToday = day.date === today
            return (
              <Box key={day.date} sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75 }}>
                {isToday && (
                  <Typography variant="amount" sx={{ fontSize: '0.75rem', color: 'primary.main', fontWeight: 700 }}>
                    {formatValue(day.amount)}
                  </Typography>
                )}
                <Box
                  sx={(theme) => ({
                    width: '100%',
                    maxWidth: 36,
                    height: max > 0 ? Math.max((day.amount / max) * BAR_AREA, 4) : 4,
                    borderRadius: 1,
                    bgcolor: isToday ? theme.palette.primary.main : theme.palette.nexora.primarySoft,
                  })}
                />
                <Typography variant="caption" sx={{ color: isToday ? 'primary.main' : 'text.secondary', fontWeight: isToday ? 700 : 500 }}>
                  {DAY_INITIALS[mondayIndexOf(day.date)]}
                </Typography>
              </Box>
            )
          })}
        </Box>
      )}
      renderTable={() => (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('lastSevenDays.day')}</TableCell>
              <TableCell align="right">{t('table.amount')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {days.map((day) => (
              <TableRow key={day.date}>
                <TableCell>{day.date === today ? t('lastSevenDays.today') : formatDateShort(day.date)}</TableCell>
                <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                  {formatValue(day.amount)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    />
  )
}
