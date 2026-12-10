/**
 * Métricas de Inicio (W14.2) a partir de los movimientos que ya entrega el
 * API. "Gasto" usa la misma definición que DashboardService en nexora-api:
 * EXPENSE + CREDIT_CARD_PURCHASE (el pago de tarjeta solo cubre una deuda ya
 * contada). Fechas ISO "YYYY-MM-DD" (UTC). Puro: se prueba con node --test.
 *
 * Limitación: suma montos en la moneda de cada cuenta (el backend convierte a
 * la base); con cuentas solo en MXN coincide con el dashboard.
 */
import { addDays, daysInMonth, monthKey, mondayIndexOf, type YearMonth } from '../ui/calendar.ts'

export interface MovementLike {
  date: string
  amount: number
  type: string
  status: string
}

export interface SpendingSummary {
  today: number
  /** Del lunes a hoy. */
  week: number
  month: number
  monthCount: number
  /** Días que cuentan para el promedio (transcurridos del mes). */
  elapsedDays: number
  dailyAverage: number
}

const SPENDING_TYPES = new Set(['EXPENSE', 'CREDIT_CARD_PURCHASE'])

export function isSpending(movement: MovementLike): boolean {
  return SPENDING_TYPES.has(movement.type) && movement.status !== 'VOIDED'
}

/** Cada gasto como { día, monto }; lo comparten Inicio, Movimientos y Métricas para que "gasto" signifique lo mismo. */
export function spendingByDay(movements: readonly MovementLike[]): { day: string; amount: number }[] {
  return movements
    .filter(isSpending)
    .map((movement) => ({ day: movement.date.slice(0, 10), amount: movement.amount }))
}

export const sum = (amounts: number[]) => amounts.reduce((total, amount) => total + amount, 0)

/** Días del mes que cuentan para el promedio: todos si ya pasó, hasta hoy si es el actual, ninguno si es futuro. */
function elapsedDays(ym: YearMonth, today: string): number {
  const key = monthKey(ym)
  const todayKey = today.slice(0, 7)
  if (key < todayKey) return daysInMonth(ym)
  return key === todayKey ? Number(today.slice(8, 10)) : 0
}

export function spendingSummary(movements: readonly MovementLike[], today: string, month: YearMonth): SpendingSummary {
  const spending = spendingByDay(movements)
  const weekStart = addDays(today, -mondayIndexOf(today))
  const monthPrefix = `${monthKey(month)}-`
  const inMonth = spending.filter((item) => item.day.startsWith(monthPrefix))
  const monthTotal = sum(inMonth.map((item) => item.amount))
  const days = elapsedDays(month, today)
  return {
    today: sum(spending.filter((item) => item.day === today).map((item) => item.amount)),
    week: sum(spending.filter((item) => item.day >= weekStart && item.day <= today).map((item) => item.amount)),
    month: monthTotal,
    monthCount: inMonth.length,
    elapsedDays: days,
    dailyAverage: days > 0 ? monthTotal / days : 0,
  }
}

/** Gasto por día de los últimos `count` días, del más antiguo a hoy. */
export function lastDays(movements: readonly MovementLike[], today: string, count = 7): { date: string; amount: number }[] {
  const spending = spendingByDay(movements)
  return Array.from({ length: count }, (_, index) => {
    const date = addDays(today, index - count + 1)
    return { date, amount: sum(spending.filter((item) => item.day === date).map((item) => item.amount)) }
  })
}

export function daysUntil(today: string, date: string): number {
  const toUtc = (iso: string) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`)
  return Math.round((toUtc(date) - toUtc(today)) / 86_400_000)
}

/**
 * Clave i18n y conteo del chip de vencimiento: "Vence en N días" o, si la
 * fecha ya pasó, "Venció hace N días" (igual que Android), nunca días negativos.
 */
export function dueLabel(daysLeft: number): { key: 'dueIn' | 'overdue'; count: number } {
  return daysLeft < 0 ? { key: 'overdue', count: -daysLeft } : { key: 'dueIn', count: daysLeft }
}

export interface UpcomingPayment {
  kind: 'card' | 'scheduled'
  id: string
  name: string
  date: string
  amount: number
  currency: string
}

/** De hoy a hoy + `days`, por fecha (estable dentro del mismo día). */
export function upcomingWithin(items: readonly UpcomingPayment[], today: string, days = 30): UpcomingPayment[] {
  const until = addDays(today, days)
  return items.filter((item) => item.date >= today && item.date <= until).sort((a, b) => a.date.localeCompare(b.date))
}

interface ScheduledChargeLike {
  id: string
  name: string
  amount: number
  currency: string
  status: string
  nextRunDate: string | null
}

export function upcomingFromScheduledCharges(charges: readonly ScheduledChargeLike[]): UpcomingPayment[] {
  return charges.flatMap((charge) =>
    charge.status === 'ACTIVE' && charge.nextRunDate
      ? [{ kind: 'scheduled' as const, id: charge.id, name: charge.name, date: charge.nextRunDate, amount: charge.amount, currency: charge.currency }]
      : [],
  )
}

export type DayPart = 'morning' | 'afternoon' | 'night'

// Mismos umbrales que HomeStats.kt (nexora-android).
const MORNING_START = 5
const AFTERNOON_START = 12
const NIGHT_START = 19

/** "Buenos días" de 5 a 11, "Buenas tardes" de 12 a 18 y "Buenas noches" el resto. */
export function dayPartOf(hour: number): DayPart {
  if (hour >= MORNING_START && hour < AFTERNOON_START) return 'morning'
  return hour >= AFTERNOON_START && hour < NIGHT_START ? 'afternoon' : 'night'
}
