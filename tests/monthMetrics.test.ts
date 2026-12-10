/**
 * Métricas del mes (W14.3): ingresos y gasto del mes, promedios diario y
 * semanal, variación contra el mes anterior, reparto del gasto (por categoría
 * o por cuenta) con porcentajes y serie mensual. "Gasto" = EXPENSE +
 * CREDIT_CARD_PURCHASE sin anulados, igual que Inicio y Movimientos.
 */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { averagesIn, isIncome, monthlySeries, sharesIn, totalsIn, variation } from '../src/components/reports/monthMetrics.ts'

const tx = (date: string, amount: number, type = 'EXPENSE', extra: { categoryId?: string | null; accountId?: string; status?: string } = {}) => ({
  date,
  amount,
  type,
  status: extra.status ?? 'POSTED',
  categoryId: extra.categoryId ?? null,
  accountId: extra.accountId ?? 'cash',
})

const DECEMBER = { from: '2026-12-01', to: '2026-12-31' }

describe('totalsIn', () => {
  test('con un rango que no es un mes, cuenta solo esos días', () => {
    const totals = totalsIn([tx('2026-12-09', 100), tx('2026-12-10', 200), tx('2026-12-16', 300), tx('2026-12-17', 400)], { from: '2026-12-10', to: '2026-12-16' })
    assert.deepEqual(totals, { income: 0, spending: 500 })
  })

  test('cuenta en su día una fecha con hora', () => {
    assert.deepEqual(totalsIn([tx('2026-12-16T23:59:00', 50)], { from: '2026-12-10', to: '2026-12-16' }), { income: 0, spending: 50 })
  })

  test('suma ingresos y gasto solo del mes pedido', () => {
    const totals = totalsIn(
      [
        tx('2026-12-01', 29000, 'INCOME'),
        tx('2026-12-02', 5000, 'EXPENSE'),
        tx('2026-12-03', 212.55, 'CREDIT_CARD_PURCHASE'),
        tx('2026-11-30', 999, 'EXPENSE'),
        tx('2027-01-01', 1000, 'INCOME'),
      ],
      DECEMBER,
    )
    assert.deepEqual(totals, { income: 29000, spending: 5212.55 })
  })

  test('no cuenta transferencias, pagos de tarjeta, reembolsos ni anulados', () => {
    const totals = totalsIn(
      [
        tx('2026-12-01', 100, 'TRANSFER'),
        tx('2026-12-01', 200, 'CREDIT_CARD_PAYMENT'),
        tx('2026-12-01', 300, 'REFUND'),
        tx('2026-12-01', 400, 'INCOME', { status: 'VOIDED' }),
        tx('2026-12-01', 500, 'EXPENSE', { status: 'VOIDED' }),
      ],
      DECEMBER,
    )
    assert.deepEqual(totals, { income: 0, spending: 0 })
  })
})

describe('averagesIn', () => {
  test('en el mes actual divide entre los días transcurridos', () => {
    const averages = averagesIn(2245.3, DECEMBER, '2026-12-03')
    assert.equal(averages.days, 3)
    assert.ok(Math.abs(averages.daily - 748.4333) < 0.001)
  })

  test('el promedio semanal son 7 días de promedio diario', () => {
    const averages = averagesIn(1400, DECEMBER, '2026-12-14')
    assert.equal(averages.daily, 100)
    assert.equal(averages.weekly, 700)
  })

  test('en la primera semana el promedio semanal es lo gastado, sin extrapolar', () => {
    const averages = averagesIn(300, DECEMBER, '2026-12-03')
    assert.equal(averages.weekly, 300)
  })

  test('justo al cumplir 7 días el semanal ya es el gasto completo', () => {
    assert.equal(averagesIn(700, DECEMBER, '2026-12-07').weekly, 700)
    assert.equal(averagesIn(800, DECEMBER, '2026-12-08').weekly, 700)
  })

  test('un mes pasado usa todos sus días', () => {
    const averages = averagesIn(3100, DECEMBER, '2027-02-10')
    assert.equal(averages.days, 31)
    assert.equal(averages.daily, 100)
    assert.equal(averages.weekly, 700)
  })

  test('un rango de días sigue la misma regla', () => {
    const averages = averagesIn(1400, { from: '2026-12-01', to: '2026-12-14' }, '2027-01-01')
    assert.deepEqual(averages, { days: 14, daily: 100, weekly: 700 })
  })

  test('un mes futuro no tiene promedio', () => {
    assert.deepEqual(averagesIn(500, DECEMBER, '2026-11-20'), { days: 0, daily: 0, weekly: 0 })
  })
})

describe('variation', () => {
  test('es la proporción de cambio contra el mes anterior', () => {
    assert.equal(variation(150, 100), 0.5)
    assert.equal(variation(22, 100), -0.78)
  })

  test('sin gasto el mes anterior no hay con qué comparar', () => {
    assert.equal(variation(100, 0), null)
  })

  test('un mes anterior con gasto menor a un peso sí compara', () => {
    assert.equal(variation(1, 0.5), 1)
  })

  test('sin gasto en ninguno de los dos meses tampoco', () => {
    assert.equal(variation(0, 0), null)
  })
})

describe('sharesIn', () => {
  const movements = [
    tx('2026-12-01', 1308.8, 'EXPENSE', { categoryId: 'despensa' }),
    tx('2026-12-02', 345, 'CREDIT_CARD_PURCHASE', { categoryId: 'salud' }),
    tx('2026-12-02', 145, 'EXPENSE', { categoryId: 'comidas' }),
    tx('2026-12-03', 156.5, 'EXPENSE', { categoryId: 'transporte' }),
    tx('2026-12-03', 290, 'EXPENSE', { categoryId: 'entretenimiento' }),
    tx('2026-11-03', 5000, 'EXPENSE', { categoryId: 'despensa' }),
    tx('2026-12-03', 9000, 'INCOME', { categoryId: 'sueldo' }),
  ]

  test('agrupa el gasto del mes por la clave, de mayor a menor', () => {
    const shares = sharesIn(movements, DECEMBER, (movement) => movement.categoryId ?? '')
    assert.deepEqual(
      shares.map(({ key, amount }) => [key, amount]),
      [
        ['despensa', 1308.8],
        ['salud', 345],
        ['entretenimiento', 290],
        ['transporte', 156.5],
        ['comidas', 145],
      ],
    )
  })

  test('cada grupo trae su porcentaje del total, redondeado', () => {
    const shares = sharesIn(movements, DECEMBER, (movement) => movement.categoryId ?? '')
    assert.deepEqual(
      shares.map(({ percent }) => percent),
      [58, 15, 13, 7, 6],
    )
  })

  test('suma varios movimientos de la misma clave', () => {
    const shares = sharesIn(
      [tx('2026-12-01', 100, 'EXPENSE', { accountId: 'nu' }), tx('2026-12-02', 300, 'CREDIT_CARD_PURCHASE', { accountId: 'nu' }), tx('2026-12-02', 100)],
      DECEMBER,
      (movement) => movement.accountId,
    )
    assert.deepEqual(shares, [
      { key: 'nu', amount: 400, percent: 80 },
      { key: 'cash', amount: 100, percent: 20 },
    ])
  })

  test('con otro criterio reparte ingresos en lugar de gasto', () => {
    const shares = sharesIn(movements, DECEMBER, (movement) => movement.categoryId ?? '', isIncome)
    assert.deepEqual(shares, [{ key: 'sueldo', amount: 9000, percent: 100 }])
  })

  test('sin gasto en el mes no hay grupos', () => {
    assert.deepEqual(sharesIn([tx('2026-12-01', 100, 'INCOME')], DECEMBER, (movement) => movement.accountId), [])
  })
})

describe('monthlySeries', () => {
  test('da ingresos y gasto por mes, en el orden de los meses pedidos, con ceros donde no hubo', () => {
    const series = monthlySeries(
      [
        tx('2026-10-05', 20000, 'INCOME'),
        tx('2026-10-06', 1200),
        tx('2026-12-01', 29000, 'INCOME'),
        tx('2026-12-02', 500, 'CREDIT_CARD_PURCHASE'),
        tx('2026-12-02', 100, 'TRANSFER'),
      ],
      [
        { year: 2026, month: 10 },
        { year: 2026, month: 11 },
        { year: 2026, month: 12 },
      ],
    )
    assert.deepEqual(series, [
      { month: '2026-10', income: 20000, spending: 1200 },
      { month: '2026-11', income: 0, spending: 0 },
      { month: '2026-12', income: 29000, spending: 500 },
    ])
  })
})
