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

/** { 2026, 12 } -> "2026-12" (el prefijo de sus fechas ISO). */
export function monthKey({ year, month }: YearMonth): string {
  return `${year}-${pad(month)}`
}

export function daysInMonth({ year, month }: YearMonth): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

export function monthGrid(ym: YearMonth): CalendarCell[][] {
  const prefix = mondayIndexOf(`${ym.year}-${pad(ym.month)}-01`)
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

/** "YYYY-MM-DD" ± n días (UTC, sin corrimientos por zona horaria). */
export function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

/** 0 = lunes … 6 = domingo. */
export function mondayIndexOf(isoDate: string): number {
  const [year, month, day] = isoDate.split('-').map(Number)
  return (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7
}

/** Hoy en la zona horaria del navegador, como "YYYY-MM-DD". */
export function localTodayIso(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}
