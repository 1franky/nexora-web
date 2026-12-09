/**
 * Cuadrícula de un mes para la vista Calendario (lunes primero, como en
 * México). Fechas ISO "YYYY-MM-DD" calculadas en UTC para que la zona horaria
 * del navegador no corra un día. Sin imports de runtime (tests con node --test).
 */
export interface YearMonth {
  year: number
  /** 1–12 */
  month: number
}

export type CalendarCell = { date: string; day: number } | null

const pad = (value: number) => String(value).padStart(2, '0')

function daysInMonth({ year, month }: YearMonth): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

/** 0 = lunes … 6 = domingo. */
function mondayIndexOfFirstDay({ year, month }: YearMonth): number {
  return (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7
}

export function monthGrid(ym: YearMonth): CalendarCell[][] {
  const prefix = mondayIndexOfFirstDay(ym)
  const cells: CalendarCell[] = Array.from({ length: prefix }, () => null)
  for (let day = 1; day <= daysInMonth(ym); day++) {
    cells.push({ date: `${ym.year}-${pad(ym.month)}-${pad(day)}`, day })
  }
  while (cells.length % 7 !== 0) cells.push(null)
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7))
}

export function shiftMonth({ year, month }: YearMonth, delta: number): YearMonth {
  const index = year * 12 + (month - 1) + delta
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}
