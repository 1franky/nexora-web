/** Mezcla de la preferencia guardada de widgets con el catálogo actual (W14.2 agrega widgets nuevos). */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { mergeWithDefaults } from '../src/components/dashboard/layout.ts'

const defaults = [
  { id: 'hero', visible: true },
  { id: 'today', visible: true },
  { id: 'netWorth', visible: true },
  { id: 'income', visible: false },
  { id: 'charts', visible: true },
]

describe('mergeWithDefaults', () => {
  test('sin preferencia guardada se usa el orden por defecto', () => {
    assert.deepEqual(mergeWithDefaults(null, defaults), defaults)
  })

  test('respeta orden y visibilidad guardados', () => {
    const stored = [
      { id: 'charts', visible: false },
      { id: 'netWorth', visible: true },
      { id: 'income', visible: true },
      { id: 'today', visible: true },
      { id: 'hero', visible: false },
    ]
    assert.deepEqual(mergeWithDefaults(stored, defaults), stored)
  })

  test('un widget nuevo entra en su posición por defecto, no al final', () => {
    const stored = [
      { id: 'netWorth', visible: true },
      { id: 'income', visible: false },
      { id: 'charts', visible: true },
    ]
    assert.deepEqual(mergeWithDefaults(stored, defaults), [
      { id: 'hero', visible: true },
      { id: 'today', visible: true },
      { id: 'netWorth', visible: true },
      { id: 'income', visible: false },
      { id: 'charts', visible: true },
    ])
  })

  test('el nuevo queda detrás de su vecino por defecto aunque el usuario lo haya movido', () => {
    const stored = [
      { id: 'charts', visible: true },
      { id: 'hero', visible: true },
      { id: 'netWorth', visible: true },
      { id: 'income', visible: true },
    ]
    assert.deepEqual(mergeWithDefaults(stored, defaults), [
      { id: 'charts', visible: true },
      { id: 'hero', visible: true },
      { id: 'today', visible: true },
      { id: 'netWorth', visible: true },
      { id: 'income', visible: true },
    ])
  })

  test('un widget nuevo hereda su visibilidad por defecto', () => {
    const stored = [{ id: 'hero', visible: true }, { id: 'today', visible: true }, { id: 'netWorth', visible: true }, { id: 'charts', visible: true }]
    assert.deepEqual(mergeWithDefaults(stored, defaults).find((entry) => entry.id === 'income'), { id: 'income', visible: false })
  })

  test('descarta ids desconocidos, repetidos o entradas mal formadas', () => {
    const stored = [{ id: 'viejo', visible: true }, null, { id: 'hero', visible: false }, { id: 'hero', visible: true }, { visible: true }] as unknown[]
    const result = mergeWithDefaults(stored, defaults)
    assert.deepEqual(result.map((entry) => entry.id), ['hero', 'today', 'netWorth', 'income', 'charts'])
    assert.equal(result[0].visible, false)
  })

  test('una preferencia que no es arreglo se ignora', () => {
    assert.deepEqual(mergeWithDefaults({ hero: true } as unknown, defaults), defaults)
  })
})
