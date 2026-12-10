/**
 * Métricas de Inicio (W14.2) calculadas a partir de los movimientos: gasto de
 * hoy / semana / mes, promedio diario, serie de los últimos 7 días y próximos
 * pagos a 30 días. "Gasto" = EXPENSE + CREDIT_CARD_PURCHASE (misma definición
 * que DashboardService en nexora-api), sin movimientos anulados.
 */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import {
  dayPartOf,
  daysUntil,
  dueLabel,
  lastDays,
  spendingSummary,
  upcomingFromScheduledCharges,
  upcomingWithin,
  type UpcomingPayment,
} from '../src/components/dashboard/homeMetrics.ts'

const tx = (date: string, amount: number, type = 'EXPENSE', status = 'POSTED') => ({ date, amount, type, status })

// Jueves 3 de diciembre de 2026: la semana (lunes primero) empieza el lunes 30 de noviembre.
const TODAY = '2026-12-03'
const DECEMBER = { year: 2026, month: 12 }

describe('spendingSummary', () => {
  const movements = [
    tx('2026-12-03', 100),
    tx('2026-12-03', 50, 'CREDIT_CARD_PURCHASE'),
    tx('2026-12-02', 200),
    tx('2026-12-01', 300),
    tx('2026-11-30', 400), // lunes: misma semana, otro mes
    tx('2026-11-29', 999), // domingo anterior: fuera de la semana
    tx('2026-12-03', 5000, 'INCOME'),
    tx('2026-12-03', 700, 'TRANSFER'),
    tx('2026-12-03', 800, 'CREDIT_CARD_PAYMENT'),
    tx('2026-12-02', 900, 'EXPENSE', 'VOIDED'),
  ]

  test('hoy suma solo los gastos con fecha de hoy (débito y compras con tarjeta)', () => {
    assert.equal(spendingSummary(movements, TODAY, DECEMBER).today, 150)
  })

  test('la semana va del lunes a hoy, aunque cruce de mes', () => {
    assert.equal(spendingSummary(movements, TODAY, DECEMBER).week, 1050)
  })

  test('el mes suma y cuenta solo los gastos del mes elegido', () => {
    const summary = spendingSummary(movements, TODAY, DECEMBER)
    assert.equal(summary.month, 650)
    assert.equal(summary.monthCount, 4)
  })

  test('ingresos, transferencias, pagos de tarjeta y anulados no son gasto', () => {
    const summary = spendingSummary(
      [tx(TODAY, 1, 'INCOME'), tx(TODAY, 1, 'TRANSFER'), tx(TODAY, 1, 'CREDIT_CARD_PAYMENT'), tx(TODAY, 1, 'EXPENSE', 'VOIDED')],
      TODAY,
      DECEMBER,
    )
    assert.deepEqual(summary, { today: 0, week: 0, month: 0, monthCount: 0, elapsedDays: 3, dailyAverage: 0 })
  })

  test('promedio diario del mes en curso: entre los días transcurridos, hoy incluido', () => {
    const summary = spendingSummary(movements, TODAY, DECEMBER)
    assert.equal(summary.elapsedDays, 3)
    assert.equal(summary.dailyAverage, 650 / 3)
  })

  test('promedio diario de un mes pasado: entre todos sus días', () => {
    const summary = spendingSummary([tx('2026-11-10', 300), tx('2026-11-30', 600)], TODAY, { year: 2026, month: 11 })
    assert.equal(summary.elapsedDays, 30)
    assert.equal(summary.dailyAverage, 900 / 30)
    assert.equal(summary.monthCount, 2)
  })

  test('el día 1 del mes el promedio es lo gastado ese día', () => {
    assert.equal(spendingSummary([tx('2026-12-01', 90)], '2026-12-01', DECEMBER).dailyAverage, 90)
  })

  test('un mes futuro no tiene promedio', () => {
    const summary = spendingSummary([tx('2027-01-05', 100)], TODAY, { year: 2027, month: 1 })
    assert.equal(summary.elapsedDays, 0)
    assert.equal(summary.dailyAverage, 0)
  })

  test('acepta fechas con hora', () => {
    assert.equal(spendingSummary([tx('2026-12-03T22:10:00', 80)], TODAY, DECEMBER).today, 80)
  })
})

describe('lastDays', () => {
  test('siete días del más antiguo a hoy, con ceros donde no hubo gasto', () => {
    const series = lastDays([tx('2026-12-03', 100), tx('2026-12-03', 20), tx('2026-11-28', 50), tx('2026-11-26', 999)], TODAY)
    assert.deepEqual(series, [
      { date: '2026-11-27', amount: 0 },
      { date: '2026-11-28', amount: 50 },
      { date: '2026-11-29', amount: 0 },
      { date: '2026-11-30', amount: 0 },
      { date: '2026-12-01', amount: 0 },
      { date: '2026-12-02', amount: 0 },
      { date: '2026-12-03', amount: 120 },
    ])
  })

  test('ignora lo que no es gasto y acepta otro largo de serie', () => {
    const series = lastDays([tx('2026-12-03', 10, 'INCOME'), tx('2026-12-02', 30)], TODAY, 2)
    assert.deepEqual(series, [
      { date: '2026-12-02', amount: 30 },
      { date: '2026-12-03', amount: 0 },
    ])
  })

  test('cruza de año', () => {
    assert.deepEqual(
      lastDays([], '2027-01-02', 3).map((day) => day.date),
      ['2026-12-31', '2027-01-01', '2027-01-02'],
    )
  })
})

describe('daysUntil', () => {
  test('días naturales entre hoy y la fecha', () => {
    assert.equal(daysUntil(TODAY, '2026-12-11'), 8)
    assert.equal(daysUntil(TODAY, TODAY), 0)
    assert.equal(daysUntil(TODAY, '2027-01-02'), 30)
    assert.equal(daysUntil(TODAY, '2026-12-01'), -2)
  })
})

describe('dueLabel', () => {
  test('si aún no vence, usa la clave de "vence en" con los días que faltan', () => {
    assert.deepEqual(dueLabel(0), { key: 'dueIn', count: 0 })
    assert.deepEqual(dueLabel(1), { key: 'dueIn', count: 1 })
    assert.deepEqual(dueLabel(8), { key: 'dueIn', count: 8 })
  })

  test('si ya venció, usa la clave de "venció hace" con los días en positivo', () => {
    assert.deepEqual(dueLabel(-1), { key: 'overdue', count: 1 })
    assert.deepEqual(dueLabel(-12), { key: 'overdue', count: 12 })
  })
})

describe('upcomingWithin', () => {
  const payment = (id: string, date: string): UpcomingPayment => ({ kind: 'card', id, name: id, date, amount: 1, currency: 'MXN' })

  test('deja los de hoy hasta hoy + 30 días, ordenados por fecha', () => {
    const result = upcomingWithin([payment('c', '2027-01-02'), payment('a', TODAY), payment('fuera', '2027-01-03'), payment('b', '2026-12-10')], TODAY)
    assert.deepEqual(result.map((item) => item.id), ['a', 'b', 'c'])
  })

  test('descarta los vencidos', () => {
    assert.deepEqual(upcomingWithin([payment('ayer', '2026-12-02')], TODAY), [])
  })

  test('la ventana se puede acortar', () => {
    assert.deepEqual(upcomingWithin([payment('a', '2026-12-04'), payment('b', '2026-12-05')], TODAY, 1).map((item) => item.id), ['a'])
  })

  test('mismo día: conserva el orden recibido', () => {
    assert.deepEqual(upcomingWithin([payment('x', '2026-12-09'), payment('y', '2026-12-09')], TODAY).map((item) => item.id), ['x', 'y'])
  })
})

describe('upcomingFromScheduledCharges', () => {
  const charge = (id: string, status: string, nextRunDate: string | null) => ({ id, name: `Cargo ${id}`, amount: 249, currency: 'MXN', status, nextRunDate })

  test('solo los activos con próximo cargo, como pagos programados', () => {
    const result = upcomingFromScheduledCharges([charge('1', 'ACTIVE', '2026-12-15'), charge('2', 'PAUSED', '2026-12-16'), charge('3', 'ACTIVE', null), charge('4', 'FINISHED', null)])
    assert.deepEqual(result, [{ kind: 'scheduled', id: '1', name: 'Cargo 1', date: '2026-12-15', amount: 249, currency: 'MXN' }])
  })
})

describe('dayPartOf', () => {
  // Mismos límites que HomeStatsTest.kt de nexora-android.
  test('el saludo depende de la hora del día', () => {
    assert.equal(dayPartOf(4), 'night')
    assert.equal(dayPartOf(5), 'morning')
    assert.equal(dayPartOf(11), 'morning')
    assert.equal(dayPartOf(12), 'afternoon')
    assert.equal(dayPartOf(18), 'afternoon')
    assert.equal(dayPartOf(19), 'night')
    assert.equal(dayPartOf(0), 'night')
  })
})
