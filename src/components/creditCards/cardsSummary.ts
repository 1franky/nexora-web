/**
 * Lógica pura de Tarjetas (W14.4): degradado de cada tarjeta y resumen
 * "Por pagar" con lo que entrega GET /credit-cards. "Por pagar" es la deuda
 * actual: el API no da el saldo del estado de cuenta. Probado con node --test.
 */
import { pickByKey } from '../../theme/pickColor.ts'
import { cardGradients, type CardGradient } from '../../theme/tokens.ts'
import { daysUntil } from '../dashboard/homeMetrics.ts'

/** Degradado estable por id (el mismo en la lista, el detalle e Inicio); uno guardado, si existiera, manda. */
export function cardGradientFor(cardId: string, storedKey?: string | null): CardGradient {
  return pickByKey(cardGradients, cardId, storedKey)
}

interface CardLike {
  id: string
  name: string
  currency: string
  creditLimit: number
  currentDebt: number
  availableCredit: number
  nextPaymentDueDate: string
  status: string
}

export interface NextPayment {
  cardId: string
  name: string
  date: string
  amount: number
  daysLeft: number
}

export interface CardsSummary {
  currency: string
  debt: number
  limit: number
  available: number
  /** La tarjeta con deuda que vence antes; null si ninguna debe. */
  nextPayment: NextPayment | null
}

function summarize(currency: string, cards: readonly CardLike[], today: string): CardsSummary {
  const total = (pick: (card: CardLike) => number) => cards.reduce((sum, card) => sum + pick(card), 0)
  const [next] = cards.filter((card) => card.currentDebt > 0).sort((a, b) => a.nextPaymentDueDate.localeCompare(b.nextPaymentDueDate))
  return {
    currency,
    debt: total((card) => card.currentDebt),
    limit: total((card) => card.creditLimit),
    available: total((card) => card.availableCredit),
    nextPayment: next
      ? { cardId: next.id, name: next.name, date: next.nextPaymentDueDate, amount: next.currentDebt, daysLeft: daysUntil(today, next.nextPaymentDueDate) }
      : null,
  }
}

/** Un resumen por moneda (no se suman pesos con dólares) de las tarjetas activas; la moneda con más tarjetas primero. */
export function cardsSummary(cards: readonly CardLike[], today: string): CardsSummary[] {
  const byCurrency = new Map<string, CardLike[]>()
  for (const card of cards.filter((item) => item.status === 'ACTIVE')) {
    byCurrency.set(card.currency, [...(byCurrency.get(card.currency) ?? []), card])
  }
  return [...byCurrency.entries()].sort(([, a], [, b]) => b.length - a.length).map(([currency, group]) => summarize(currency, group, today))
}
