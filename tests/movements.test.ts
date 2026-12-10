/** Agrupación de movimientos por día y subtítulo `fecha · hora · método` de cada fila. */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { groupByDay, matchesSearch, movementSubtitle } from '../src/components/ui/movements.ts'

describe('groupByDay', () => {
  test('agrupa por día, del más reciente al más antiguo', () => {
    const groups = groupByDay([
      { id: 'a', date: '2026-12-01' },
      { id: 'b', date: '2026-12-03' },
      { id: 'c', date: '2026-12-01' },
      { id: 'd', date: '2026-12-02' },
    ])
    assert.deepEqual(
      groups.map((group) => [group.date, group.items.map((item) => item.id)]),
      [
        ['2026-12-03', ['b']],
        ['2026-12-02', ['d']],
        ['2026-12-01', ['a', 'c']],
      ],
    )
  })

  test('dentro de un día conserva el orden de entrada', () => {
    const [group] = groupByDay([
      { id: 'x', date: '2026-12-03' },
      { id: 'y', date: '2026-12-03' },
      { id: 'z', date: '2026-12-03' },
    ])
    assert.deepEqual(group.items.map((item) => item.id), ['x', 'y', 'z'])
  })

  test('una fecha con hora cuenta en su día', () => {
    const groups = groupByDay([
      { id: 'a', date: '2026-12-03T08:40:00' },
      { id: 'b', date: '2026-12-03' },
    ])
    assert.deepEqual(groups.map((group) => group.date), ['2026-12-03'])
    assert.equal(groups[0].items.length, 2)
  })

  test('cruza meses y años en orden', () => {
    const groups = groupByDay([
      { date: '2026-11-30' },
      { date: '2027-01-01' },
      { date: '2026-12-31' },
    ])
    assert.deepEqual(groups.map((group) => group.date), ['2027-01-01', '2026-12-31', '2026-11-30'])
  })

  test('sin movimientos no hay grupos', () => {
    assert.deepEqual(groupByDay([]), [])
  })
})

describe('movementSubtitle', () => {
  test('fecha, hora y método separados por punto medio', () => {
    assert.equal(movementSubtitle({ date: '2026-12-03', time: '08:40', method: 'Efectivo' }), '3 dic · 8:40 a.m. · Efectivo')
  })

  test('hora de la tarde en formato de 12 horas', () => {
    assert.equal(movementSubtitle({ time: '20:05' }), '8:05 p.m.')
  })

  test('mediodía es p.m. y medianoche es 12 a.m.', () => {
    assert.equal(movementSubtitle({ time: '12:00' }), '12:00 p.m.')
    assert.equal(movementSubtitle({ time: '00:15' }), '12:15 a.m.')
  })

  test('acepta hora con segundos', () => {
    assert.equal(movementSubtitle({ time: '11:59:59' }), '11:59 a.m.')
  })

  test('omite las partes que faltan sin dejar separadores sueltos', () => {
    assert.equal(movementSubtitle({ date: '2026-12-03', method: 'TDC · Banco' }), '3 dic · TDC · Banco')
    assert.equal(movementSubtitle({ method: 'Efectivo' }), 'Efectivo')
    assert.equal(movementSubtitle({ date: null, time: '', method: undefined }), '')
  })
})

describe('matchesSearch', () => {
  const fields = ['Súper semanal', null, 'Despensa', 'Vales']

  test('sin texto todo coincide', () => {
    assert.equal(matchesSearch(fields, ''), true)
    assert.equal(matchesSearch(fields, '   '), true)
  })

  test('busca en cualquiera de los campos', () => {
    assert.equal(matchesSearch(fields, 'despensa'), true)
    assert.equal(matchesSearch(fields, 'vales'), true)
    assert.equal(matchesSearch(fields, 'farmacia'), false)
  })

  test('ignora mayúsculas y acentos en ambos lados', () => {
    assert.equal(matchesSearch(fields, 'SUPER'), true)
    assert.equal(matchesSearch(['Cafe y pan'], 'café'), true)
  })

  test('cada palabra debe aparecer, aunque sea en campos distintos', () => {
    assert.equal(matchesSearch(fields, 'super vales'), true)
    assert.equal(matchesSearch(fields, 'super farmacia'), false)
  })
})
