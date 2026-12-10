/**
 * Métricas de un rango (W14.3; el mes es el caso por defecto) calculadas en el front con los movimientos que ya
 * entrega GET /reports. "Gasto" es isSpending (igual que Inicio y
 * Movimientos); el total del reporte solo cuenta EXPENSE, así que aquí no se
 * usa para que "Gastado" no cambie de una pantalla a otra. Puro (node --test).
 */
import { isSpending, sum, type MovementLike } from '../dashboard/homeMetrics.ts'
import { monthKey, type YearMonth } from '../ui/calendar.ts'
import { elapsedDaysIn, monthRange, type DateRange } from './range.ts'

export const inRange = (movement: MovementLike, { from, to }: DateRange) => {
  const day = movement.date.slice(0, 10)
  return day >= from && day <= to
}
export const isIncome = (movement: MovementLike) => movement.type === 'INCOME' && movement.status !== 'VOIDED'

export interface MonthTotals {
  income: number
  spending: number
}

export function totalsIn(movements: readonly MovementLike[], range: DateRange): MonthTotals {
  const ofMonth = movements.filter((movement) => inRange(movement, range))
  return {
    income: sum(ofMonth.filter(isIncome).map((movement) => movement.amount)),
    spending: sum(ofMonth.filter(isSpending).map((movement) => movement.amount)),
  }
}

export interface MonthAverages {
  /** Días transcurridos del rango (0 si es futuro). */
  days: number
  daily: number
  /** Gasto por semana transcurrida; en la primera semana es lo gastado, sin extrapolar. */
  weekly: number
}

const WEEK = 7

export function averagesIn(total: number, range: DateRange, today: string): MonthAverages {
  const days = elapsedDaysIn(range, today)
  if (days === 0) return { days, daily: 0, weekly: 0 }
  return { days, daily: total / days, weekly: (total / Math.max(days, WEEK)) * WEEK }
}

/** Cambio proporcional contra el periodo anterior (0.5 = +50 %); null si el anterior no tuvo gasto. */
export function variation(current: number, previous: number): number | null {
  return previous > 0 ? (current - previous) / previous : null
}

export interface Share {
  key: string
  amount: number
  /** Porcentaje del total, entero. */
  percent: number
}

/** Lo que cumpla `include` (gasto, por defecto) en el rango, agrupado por `keyOf` (categoría, cuenta…), de mayor a menor. */
export function sharesIn<T extends MovementLike>(
  movements: readonly T[],
  range: DateRange,
  keyOf: (movement: T) => string,
  include: (movement: T) => boolean = isSpending,
): Share[] {
  const byKey = new Map<string, number>()
  for (const movement of movements) {
    if (!inRange(movement, range) || !include(movement)) continue
    const group = keyOf(movement)
    byKey.set(group, (byKey.get(group) ?? 0) + movement.amount)
  }
  const total = sum([...byKey.values()])
  return [...byKey.entries()]
    .map(([groupKey, amount]) => ({ key: groupKey, amount, percent: Math.round((amount / total) * 100) }))
    .sort((a, b) => b.amount - a.amount)
}

/** Ingresos y gasto de cada mes pedido ("yyyy-MM"), en ese orden. */
export function monthlySeries(movements: readonly MovementLike[], months: readonly YearMonth[]): ({ month: string } & MonthTotals)[] {
  return months.map((month) => ({ month: monthKey(month), ...totalsIn(movements, monthRange(month)) }))
}
