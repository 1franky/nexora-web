/** Arcos de la dona de Métricas: largo y punto de inicio de cada segmento sobre la circunferencia. */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { donutArcs } from '../src/components/reports/donut.ts'

describe('donutArcs', () => {
  test('cada segmento empieza donde acaba el anterior y su largo es su proporción, menos la separación', () => {
    assert.deepEqual(donutArcs([50, 30, 20], 100, 2), [
      { dash: 48, offset: 0 },
      { dash: 28, offset: 50 },
      { dash: 18, offset: 80 },
    ])
  })

  test('un solo segmento cierra el círculo sin separación', () => {
    assert.deepEqual(donutArcs([10], 100, 2), [{ dash: 100, offset: 0 }])
  })

  test('un segmento diminuto no desaparece', () => {
    const [, tiny] = donutArcs([999, 1], 100, 2)
    assert.ok(tiny.dash > 0)
  })
})
