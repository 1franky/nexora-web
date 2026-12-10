/**
 * Elección determinista de color de categoría / degradado de tarjeta (W14.1).
 * Ni categorías ni tarjetas tienen hoy campo de color en el API: el color sale
 * de un hash estable del id; si algún día se guarda uno, ese manda.
 */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { pickByKey, pickByOrder, stableHash } from '../src/theme/pickColor.ts'

const options = [{ key: 'green' }, { key: 'red' }, { key: 'pink' }, { key: 'blue' }, { key: 'orange' }] as const

describe('pickByKey', () => {
  test('el mismo id siempre recibe la misma opción', () => {
    const id = '3f1c2a9e-0d4b-4e7a-9a51-2b6c8d0e1f23'
    assert.equal(pickByKey(options, id), pickByKey(options, id))
  })

  test('el resultado no depende del orden en que se pidan otros ids', () => {
    const first = pickByKey(options, 'tarjeta-a')
    pickByKey(options, 'tarjeta-b')
    pickByKey(options, 'tarjeta-c')
    assert.equal(pickByKey(options, 'tarjeta-a'), first)
  })

  test('ids distintos se reparten entre varias opciones (no todo cae en una)', () => {
    const picked = new Set(Array.from({ length: 40 }, (_, i) => pickByKey(options, `categoria-${i}`).key))
    assert.ok(picked.size >= 4, `solo salieron ${[...picked].join(', ')}`)
  })

  test('cada opción es alcanzable con algún id', () => {
    const picked = new Set(Array.from({ length: 200 }, (_, i) => pickByKey(options, `id-${i}`).key))
    assert.deepEqual([...picked].sort(), options.map((option) => option.key).sort())
  })

  test('un color guardado conocido gana sobre el hash', () => {
    for (const option of options) {
      assert.equal(pickByKey(options, 'cualquier-id', option.key), option)
    }
  })

  test('un color guardado desconocido o vacío se ignora y se usa el hash', () => {
    const byHash = pickByKey(options, 'cualquier-id')
    assert.equal(pickByKey(options, 'cualquier-id', 'morado-que-ya-no-existe'), byHash)
    assert.equal(pickByKey(options, 'cualquier-id', null), byHash)
    assert.equal(pickByKey(options, 'cualquier-id', ''), byHash)
  })

  test('sin opciones es un error de programación', () => {
    assert.throws(() => pickByKey([], 'x'))
  })
})

describe('stableHash', () => {
  // Vectores publicados de FNV-1a 32: fijan el algoritmo para que Android
  // (A16) pueda replicarlo y la misma categoría tenga el mismo color en ambas apps.
  test('coincide con los vectores de referencia de FNV-1a 32', () => {
    assert.equal(stableHash(''), 0x811c9dc5)
    assert.equal(stableHash('a'), 0xe40c292c)
    assert.equal(stableHash('foobar'), 0xbf9cf968)
  })
})

describe('pickByOrder', () => {
  const palette = [{ key: 'green' }, { key: 'red' }, { key: 'blue' }]

  test('da un color distinto a cada posición mientras alcance la paleta', () => {
    assert.deepEqual(
      [0, 1, 2].map((index) => pickByOrder(palette, index).key),
      ['green', 'red', 'blue'],
    )
  })

  test('al acabarse la paleta vuelve a empezar', () => {
    assert.equal(pickByOrder(palette, 3).key, 'green')
    assert.equal(pickByOrder(palette, 7).key, 'red')
  })

  test('una paleta vacía es un error de programación', () => {
    assert.throws(() => pickByOrder([], 0), /vacía/)
  })
})
