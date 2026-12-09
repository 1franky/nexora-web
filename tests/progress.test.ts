/** Porcentaje y nivel de una barra de progreso (uso de crédito, presupuesto, avance). */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { progressOf } from '../src/components/ui/progress.ts'

describe('progressOf', () => {
  test('uso bajo: porcentaje redondeado y nivel sano', () => {
    assert.deepEqual(progressOf(457.5, 2000), { percent: 23, fill: 23, level: 'healthy' })
  })

  test('justo antes del umbral de alerta sigue sano', () => {
    assert.equal(progressOf(79.9, 100).level, 'healthy')
  })

  test('desde el 80 % es alerta', () => {
    assert.deepEqual(progressOf(80, 100), { percent: 80, fill: 80, level: 'warning' })
  })

  test('llegar exactamente al total es alerta, no excedido', () => {
    assert.deepEqual(progressOf(100, 100), { percent: 100, fill: 100, level: 'warning' })
  })

  test('pasarse del total es excedido; el porcentaje real se conserva y el relleno se topa en 100', () => {
    assert.deepEqual(progressOf(130, 100), { percent: 130, fill: 100, level: 'exceeded' })
  })

  test('el umbral de alerta se puede ajustar', () => {
    assert.equal(progressOf(60, 100, 0.5).level, 'warning')
    assert.equal(progressOf(40, 100, 0.5).level, 'healthy')
  })

  test('un valor negativo no dibuja relleno', () => {
    assert.deepEqual(progressOf(-20, 100), { percent: 0, fill: 0, level: 'healthy' })
  })

  test('total cero sin uso: vacío y sano (p. ej. tarjeta sin límite capturado)', () => {
    assert.deepEqual(progressOf(0, 0), { percent: 0, fill: 0, level: 'healthy' })
  })

  test('total cero con uso: excedido y lleno, aunque el uso sea de centavos', () => {
    assert.deepEqual(progressOf(10, 0), { percent: 100, fill: 100, level: 'exceeded' })
    assert.deepEqual(progressOf(0.5, 0), { percent: 100, fill: 100, level: 'exceeded' })
  })

  test('un total pequeño pero positivo se calcula como proporción', () => {
    assert.deepEqual(progressOf(1, 1), { percent: 100, fill: 100, level: 'warning' })
    assert.deepEqual(progressOf(0.25, 1), { percent: 25, fill: 25, level: 'healthy' })
  })
})
