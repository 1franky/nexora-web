/**
 * Tarjetas (W14.4): degradado estable de cada tarjeta y resumen "Por pagar"
 * con lo que ya entrega GET /credit-cards (deuda, límite, disponible y
 * próxima fecha de pago).
 */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { cardGradientFor, cardsSummary } from '../src/components/creditCards/cardsSummary.ts'
import { cardGradients } from '../src/theme/tokens.ts'

const card = (id: string, extra: Partial<{ name: string; currency: string; creditLimit: number; currentDebt: number; availableCredit: number; nextPaymentDueDate: string; status: string }> = {}) => ({
  id,
  name: extra.name ?? id,
  currency: extra.currency ?? 'MXN',
  creditLimit: extra.creditLimit ?? 10_000,
  currentDebt: extra.currentDebt ?? 0,
  availableCredit: extra.availableCredit ?? 10_000 - (extra.currentDebt ?? 0),
  nextPaymentDueDate: extra.nextPaymentDueDate ?? '2026-12-20',
  status: extra.status ?? 'ACTIVE',
})

const TODAY = '2026-12-03'

describe('cardGradientFor', () => {
  test('la misma tarjeta siempre tiene el mismo degradado', () => {
    assert.equal(cardGradientFor('card-1'), cardGradientFor('card-1'))
    assert.ok(cardGradients.includes(cardGradientFor('card-1')))
  })

  test('un degradado guardado manda sobre el del id', () => {
    assert.equal(cardGradientFor('card-1', 'graphite').key, 'graphite')
  })
})

describe('cardsSummary', () => {
  test('suma deuda, límite y disponible de las tarjetas activas', () => {
    const [summary] = cardsSummary(
      [
        card('bbva', { creditLimit: 25_000, currentDebt: 7_320, availableCredit: 17_680 }),
        card('nu', { creditLimit: 12_000, currentDebt: 3_450, availableCredit: 8_550 }),
        card('vieja', { creditLimit: 5_000, currentDebt: 900, availableCredit: 4_100, status: 'ARCHIVED' }),
      ],
      TODAY,
    )
    assert.equal(summary.currency, 'MXN')
    assert.equal(summary.debt, 10_770)
    assert.equal(summary.limit, 37_000)
    assert.equal(summary.available, 26_230)
  })

  test('el próximo pago es la tarjeta con deuda que vence antes, con sus días restantes', () => {
    const [summary] = cardsSummary(
      [
        card('nu', { name: 'Nu', currentDebt: 300, nextPaymentDueDate: '2026-12-28' }),
        card('bbva', { name: 'BBVA Azul', currentDebt: 4_850, nextPaymentDueDate: '2026-12-11' }),
        card('sin-deuda', { nextPaymentDueDate: '2026-12-05' }),
      ],
      TODAY,
    )
    assert.deepEqual(summary.nextPayment, { cardId: 'bbva', name: 'BBVA Azul', date: '2026-12-11', amount: 4_850, daysLeft: 8 })
  })

  test('una deuda de centavos también cuenta para el próximo pago', () => {
    const [summary] = cardsSummary([card('centavos', { currentDebt: 0.5, nextPaymentDueDate: '2026-12-04' })], TODAY)
    assert.equal(summary.nextPayment?.cardId, 'centavos')
  })

  test('sin deuda no hay próximo pago', () => {
    const [summary] = cardsSummary([card('a'), card('b')], TODAY)
    assert.equal(summary.nextPayment, null)
  })

  test('no mezcla monedas: un resumen por moneda, la de más tarjetas primero', () => {
    const summaries = cardsSummary(
      [card('usd', { currency: 'USD', currentDebt: 100 }), card('a', { currentDebt: 1_000 }), card('b', { currentDebt: 500 })],
      TODAY,
    )
    assert.deepEqual(
      summaries.map(({ currency, debt }) => [currency, debt]),
      [
        ['MXN', 1_500],
        ['USD', 100],
      ],
    )
  })

  test('sin tarjetas activas no hay resumen', () => {
    assert.deepEqual(cardsSummary([card('x', { status: 'ARCHIVED', currentDebt: 50 })], TODAY), [])
  })
})
