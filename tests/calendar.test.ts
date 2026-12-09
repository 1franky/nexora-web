/** Cuadrícula de calendario mensual, lunes primero (vista Calendario de movimientos). */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { monthGrid, shiftMonth } from '../src/components/ui/calendar.ts'

const days = (grid: ReturnType<typeof monthGrid>) => grid.map((week) => week.map((cell) => cell?.day ?? null))

describe('monthGrid', () => {
  test('diciembre 2026 empieza en martes: un hueco antes del 1 y 5 semanas', () => {
    assert.deepEqual(days(monthGrid({ year: 2026, month: 12 })), [
      [null, 1, 2, 3, 4, 5, 6],
      [7, 8, 9, 10, 11, 12, 13],
      [14, 15, 16, 17, 18, 19, 20],
      [21, 22, 23, 24, 25, 26, 27],
      [28, 29, 30, 31, null, null, null],
    ])
  })

  test('cada celda trae su fecha ISO', () => {
    const grid = monthGrid({ year: 2026, month: 12 })
    assert.deepEqual(grid[0][1], { date: '2026-12-01', day: 1 })
    assert.deepEqual(grid[4][3], { date: '2026-12-31', day: 31 })
  })

  test('un mes que empieza en domingo deja seis huecos al inicio', () => {
    const grid = monthGrid({ year: 2026, month: 2 })
    assert.deepEqual(days(grid)[0], [null, null, null, null, null, null, 1])
    assert.deepEqual(days(grid).at(-1), [23, 24, 25, 26, 27, 28, null])
  })

  test('febrero 2027 empieza en lunes y cabe exacto en 4 semanas', () => {
    const grid = monthGrid({ year: 2027, month: 2 })
    assert.equal(grid.length, 4)
    assert.deepEqual(days(grid)[0], [1, 2, 3, 4, 5, 6, 7])
    assert.deepEqual(days(grid)[3], [22, 23, 24, 25, 26, 27, 28])
  })

  test('año bisiesto: febrero 2028 tiene 29', () => {
    const last = days(monthGrid({ year: 2028, month: 2 })).flat().filter((day) => day !== null).at(-1)
    assert.equal(last, 29)
  })

  test('un mes que necesita 6 semanas (agosto 2026: empieza sábado, 31 días)', () => {
    const grid = monthGrid({ year: 2026, month: 8 })
    assert.equal(grid.length, 6)
    assert.deepEqual(days(grid)[5], [31, null, null, null, null, null, null])
    assert.equal(grid[0][5]?.date, '2026-08-01')
  })

  test('todas las semanas tienen 7 celdas', () => {
    for (let month = 1; month <= 12; month++) {
      for (const week of monthGrid({ year: 2026, month })) assert.equal(week.length, 7)
    }
  })
})

describe('shiftMonth', () => {
  test('avanza y retrocede dentro del año', () => {
    assert.deepEqual(shiftMonth({ year: 2026, month: 5 }, 1), { year: 2026, month: 6 })
    assert.deepEqual(shiftMonth({ year: 2026, month: 5 }, -1), { year: 2026, month: 4 })
  })

  test('cruza de diciembre a enero y de enero a diciembre', () => {
    assert.deepEqual(shiftMonth({ year: 2026, month: 12 }, 1), { year: 2027, month: 1 })
    assert.deepEqual(shiftMonth({ year: 2026, month: 1 }, -1), { year: 2025, month: 12 })
  })

  test('saltos de más de un año', () => {
    assert.deepEqual(shiftMonth({ year: 2026, month: 3 }, -15), { year: 2024, month: 12 })
    assert.deepEqual(shiftMonth({ year: 2026, month: 3 }, 24), { year: 2028, month: 3 })
  })
})
