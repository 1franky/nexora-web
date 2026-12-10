/**
 * Vista Calendario de Movimientos: gasto por día del mes e intensidad del
 * fondo de cada día. Puro (node --test); "gasto" sale de spendingByDay, la
 * misma definición que Inicio.
 */
import { spendingByDay, type MovementLike } from '../dashboard/homeMetrics.ts'
import { monthKey, type YearMonth } from '../ui/calendar.ts'

export interface MonthSpending {
  /** "YYYY-MM-DD" -> gasto del día; solo días con gasto. */
  byDay: Map<string, number>
  total: number
  daysWithSpending: number
  /** Gasto del día más alto (referencia de la intensidad). */
  max: number
}

export function monthSpending(movements: readonly MovementLike[], month: YearMonth): MonthSpending {
  const prefix = `${monthKey(month)}-`
  const byDay = new Map<string, number>()
  for (const { day, amount } of spendingByDay(movements)) {
    if (day.startsWith(prefix)) byDay.set(day, (byDay.get(day) ?? 0) + amount)
  }
  const amounts = [...byDay.values()]
  return {
    byDay,
    total: amounts.reduce((total, amount) => total + amount, 0),
    daysWithSpending: byDay.size,
    max: Math.max(0, ...amounts),
  }
}

export type SpendingIntensity = 0 | 1 | 2 | 3 | 4

/** 0 sin gasto; 1–4 por cuartos del día más alto (cualquier gasto se ve al menos en 1). */
export function spendingIntensity(amount: number, max: number): SpendingIntensity {
  if (amount <= 0) return 0
  return Math.min(4, Math.ceil((amount / max) * 4)) as SpendingIntensity
}
