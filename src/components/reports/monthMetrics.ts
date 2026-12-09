/**
 * Métricas del mes (W14.3) calculadas en el front con los movimientos que ya
 * entrega GET /reports. "Gasto" es isSpending (igual que Inicio y
 * Movimientos); el total del reporte solo cuenta EXPENSE, así que aquí no se
 * usa para que "Gastado" no cambie de una pantalla a otra. Puro (node --test).
 */
import { elapsedDays, isSpending, sum, type MovementLike } from '../dashboard/homeMetrics.ts'
import { monthKey, type YearMonth } from '../ui/calendar.ts'

const inMonth = (movement: MovementLike, key: string) => movement.date.slice(0, 7) === key
export const isIncome = (movement: MovementLike) => movement.type === 'INCOME' && movement.status !== 'VOIDED'

export interface MonthTotals {
  income: number
  spending: number
}

export function monthTotals(movements: readonly MovementLike[], month: YearMonth): MonthTotals {
  const key = monthKey(month)
  const ofMonth = movements.filter((movement) => inMonth(movement, key))
  return {
    income: sum(ofMonth.filter(isIncome).map((movement) => movement.amount)),
    spending: sum(ofMonth.filter(isSpending).map((movement) => movement.amount)),
  }
}

export interface MonthAverages {
  /** Días transcurridos del mes (0 si es futuro). */
  days: number
  daily: number
  /** Gasto por semana transcurrida; en la primera semana es lo gastado, sin extrapolar. */
  weekly: number
}

const WEEK = 7

export function monthAverages(total: number, month: YearMonth, today: string): MonthAverages {
  const days = elapsedDays(month, today)
  if (days === 0) return { days, daily: 0, weekly: 0 }
  return { days, daily: total / days, weekly: (total / Math.max(days, WEEK)) * WEEK }
}

/** Cambio proporcional contra el mes anterior (0.5 = +50 %); null si el anterior no tuvo gasto. */
export function variation(current: number, previous: number): number | null {
  return previous > 0 ? (current - previous) / previous : null
}

export interface Share {
  key: string
  amount: number
  /** Porcentaje del total, entero. */
  percent: number
}

/** Lo que cumpla `include` (gasto, por defecto) en el mes, agrupado por `keyOf` (categoría, cuenta…), de mayor a menor. */
export function monthShares<T extends MovementLike>(
  movements: readonly T[],
  month: YearMonth,
  keyOf: (movement: T) => string,
  include: (movement: T) => boolean = isSpending,
): Share[] {
  const key = monthKey(month)
  const byKey = new Map<string, number>()
  for (const movement of movements) {
    if (!inMonth(movement, key) || !include(movement)) continue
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
  return months.map((month) => ({ month: monthKey(month), ...monthTotals(movements, month) }))
}
