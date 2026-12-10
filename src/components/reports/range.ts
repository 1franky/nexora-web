/**
 * Rango de fechas de Métricas (ISO "YYYY-MM-DD", extremos incluidos): el mes
 * del MonthSwitcher o el que se afine en los filtros. Puro (node --test).
 */
import { addDays, daysInMonth, monthKey, shiftMonth, type YearMonth } from '../ui/calendar.ts'

export interface DateRange {
  from: string
  to: string
}

export function monthRange(month: YearMonth): DateRange {
  return { from: `${monthKey(month)}-01`, to: `${monthKey(month)}-${daysInMonth(month)}` }
}

/** El mes si el rango es exactamente un mes completo; si no, null. */
export function wholeMonthOf(range: DateRange): YearMonth | null {
  const month = { year: Number(range.from.slice(0, 4)), month: Number(range.from.slice(5, 7)) }
  const full = monthRange(month)
  return full.from === range.from && full.to === range.to ? month : null
}

const dayNumber = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000

/** Periodo con el que se compara: el mes anterior si es un mes; si no, los mismos días justo antes. */
export function previousRange(range: DateRange): DateRange {
  const month = wholeMonthOf(range)
  if (month) return monthRange(shiftMonth(month, -1))
  const length = dayNumber(range.to) - dayNumber(range.from) + 1
  return { from: addDays(range.from, -length), to: addDays(range.from, -1) }
}

/** Días del rango ya transcurridos a `today` (incluido); 0 si el rango aún no empieza. */
export function elapsedDaysIn(range: DateRange, today: string): number {
  if (today < range.from) return 0
  const end = today < range.to ? today : range.to
  return dayNumber(end) - dayNumber(range.from) + 1
}

export function isValidRange({ from, to }: DateRange): boolean {
  return from !== '' && to !== '' && from <= to
}
