/**
 * Rango de fechas de Métricas: el mes (atajo por defecto) o un rango
 * elegido en los filtros. Fechas ISO "YYYY-MM-DD", extremos incluidos.
 */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { elapsedDaysIn, isValidRange, monthRange, previousRange, wholeMonthOf } from '../src/components/reports/range.ts'

describe('monthRange', () => {
  test('del día 1 al último día del mes', () => {
    assert.deepEqual(monthRange({ year: 2026, month: 12 }), { from: '2026-12-01', to: '2026-12-31' })
    assert.deepEqual(monthRange({ year: 2028, month: 2 }), { from: '2028-02-01', to: '2028-02-29' })
  })
})

describe('wholeMonthOf', () => {
  test('reconoce un mes completo', () => {
    assert.deepEqual(wholeMonthOf({ from: '2026-11-01', to: '2026-11-30' }), { year: 2026, month: 11 })
  })

  test('un rango que no es exactamente un mes no lo es', () => {
    assert.equal(wholeMonthOf({ from: '2026-11-01', to: '2026-11-29' }), null)
    assert.equal(wholeMonthOf({ from: '2026-11-02', to: '2026-11-30' }), null)
    assert.equal(wholeMonthOf({ from: '2026-11-01', to: '2026-12-31' }), null)
  })
})

describe('previousRange', () => {
  test('de un mes completo, el mes anterior completo', () => {
    assert.deepEqual(previousRange({ from: '2026-03-01', to: '2026-03-31' }), { from: '2026-02-01', to: '2026-02-28' })
    assert.deepEqual(previousRange({ from: '2027-01-01', to: '2027-01-31' }), { from: '2026-12-01', to: '2026-12-31' })
  })

  test('de otro rango, el mismo número de días justo antes', () => {
    assert.deepEqual(previousRange({ from: '2026-12-10', to: '2026-12-16' }), { from: '2026-12-03', to: '2026-12-09' })
    assert.deepEqual(previousRange({ from: '2026-12-05', to: '2026-12-05' }), { from: '2026-12-04', to: '2026-12-04' })
  })
})

describe('elapsedDaysIn', () => {
  const december = { from: '2026-12-01', to: '2026-12-31' }

  test('cuenta del inicio a hoy, con ambos extremos', () => {
    assert.equal(elapsedDaysIn(december, '2026-12-03'), 3)
    assert.equal(elapsedDaysIn(december, '2026-12-01'), 1)
  })

  test('un rango ya pasado cuenta todos sus días', () => {
    assert.equal(elapsedDaysIn(december, '2027-01-15'), 31)
    assert.equal(elapsedDaysIn(december, '2026-12-31'), 31)
  })

  test('un rango futuro no lleva días', () => {
    assert.equal(elapsedDaysIn(december, '2026-11-30'), 0)
  })
})

describe('isValidRange', () => {
  test('ambas fechas y el inicio no después del fin', () => {
    assert.equal(isValidRange({ from: '2026-12-01', to: '2026-12-31' }), true)
    assert.equal(isValidRange({ from: '2026-12-31', to: '2026-12-31' }), true)
    assert.equal(isValidRange({ from: '2026-12-31', to: '2026-12-01' }), false)
    assert.equal(isValidRange({ from: '', to: '2026-12-01' }), false)
    assert.equal(isValidRange({ from: '2026-12-01', to: '' }), false)
  })
})
