/**
 * Vista Calendario de Movimientos (W14.3): gasto total por día del mes, total
 * del mes, días con gasto e intensidad del fondo de cada día. "Gasto" es la
 * misma definición que Inicio (EXPENSE + CREDIT_CARD_PURCHASE, sin anulados).
 */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { monthSpending, spendingIntensity } from '../src/components/transactions/monthSpending.ts'

const tx = (date: string, amount: number, type = 'EXPENSE', status = 'POSTED') => ({ date, amount, type, status })
const DECEMBER = { year: 2026, month: 12 }

describe('monthSpending', () => {
  test('suma el gasto de cada día del mes', () => {
    const result = monthSpending(
      [tx('2026-12-01', 512), tx('2026-12-02', 1000), tx('2026-12-02', 500.5, 'CREDIT_CARD_PURCHASE'), tx('2026-12-03', 202.5)],
      DECEMBER,
    )
    assert.deepEqual([...result.byDay.entries()].sort(), [
      ['2026-12-01', 512],
      ['2026-12-02', 1500.5],
      ['2026-12-03', 202.5],
    ])
  })

  test('da el total del mes, los días con gasto y el día más alto', () => {
    const result = monthSpending([tx('2026-12-01', 512), tx('2026-12-02', 1500), tx('2026-12-02', 30), tx('2026-12-03', 200)], DECEMBER)
    assert.equal(result.total, 2242)
    assert.equal(result.daysWithSpending, 3)
    assert.equal(result.max, 1530)
  })

  test('ignora ingresos, transferencias, pagos de tarjeta y anulados', () => {
    const result = monthSpending(
      [
        tx('2026-12-01', 100),
        tx('2026-12-01', 9000, 'INCOME'),
        tx('2026-12-01', 50, 'TRANSFER'),
        tx('2026-12-01', 70, 'CREDIT_CARD_PAYMENT'),
        tx('2026-12-02', 80, 'EXPENSE', 'VOIDED'),
      ],
      DECEMBER,
    )
    assert.deepEqual([...result.byDay.entries()], [['2026-12-01', 100]])
    assert.equal(result.daysWithSpending, 1)
  })

  test('deja fuera los días de otros meses', () => {
    const result = monthSpending([tx('2026-11-30', 40), tx('2026-12-31', 10), tx('2027-01-01', 99), tx('2025-12-05', 7)], DECEMBER)
    assert.deepEqual([...result.byDay.entries()], [['2026-12-31', 10]])
    assert.equal(result.total, 10)
  })

  test('un mes sin gasto da ceros', () => {
    const result = monthSpending([], DECEMBER)
    assert.equal(result.byDay.size, 0)
    assert.equal(result.total, 0)
    assert.equal(result.daysWithSpending, 0)
    assert.equal(result.max, 0)
  })

  test('cuenta en su día una fecha con hora', () => {
    const result = monthSpending([tx('2026-12-03T08:40:00', 20)], DECEMBER)
    assert.equal(result.byDay.get('2026-12-03'), 20)
  })
})

describe('spendingIntensity', () => {
  test('sin gasto el día no se pinta', () => {
    assert.equal(spendingIntensity(0, 1500), 0)
    assert.equal(spendingIntensity(0, 0), 0)
  })

  test('el día más alto llega al nivel máximo', () => {
    assert.equal(spendingIntensity(1500, 1500), 4)
  })

  test('crece en cuartos del día más alto', () => {
    assert.equal(spendingIntensity(1, 1000), 1)
    assert.equal(spendingIntensity(250, 1000), 1)
    assert.equal(spendingIntensity(251, 1000), 2)
    assert.equal(spendingIntensity(500, 1000), 2)
    assert.equal(spendingIntensity(501, 1000), 3)
    assert.equal(spendingIntensity(750, 1000), 3)
    assert.equal(spendingIntensity(751, 1000), 4)
  })

  test('un gasto mínimo frente a un día enorme sigue viéndose', () => {
    assert.equal(spendingIntensity(0.5, 1_000_000), 1)
  })
})
