/**
 * Regla única de montos (web y Android): 2 decimales solo si hay centavos
 * distintos de cero; si es entero, sin decimales. Es el patrón de las
 * capturas de referencia ($4,384.30, $202.50, $14,500, $95).
 */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { formatMoney } from '../src/components/dataviz/format.ts'

describe('formatMoney', () => {
  test('cero sin decimales', () => {
    assert.equal(formatMoney(0), '$0')
  })

  test('entero sin decimales, con separador de miles', () => {
    assert.equal(formatMoney(95), '$95')
    assert.equal(formatMoney(14500), '$14,500')
    assert.equal(formatMoney(1234567), '$1,234,567')
  })

  test('con centavos, siempre 2 decimales', () => {
    assert.equal(formatMoney(4384.3), '$4,384.30')
    assert.equal(formatMoney(202.5), '$202.50')
    assert.equal(formatMoney(0.05), '$0.05')
  })

  test('negativos con la misma regla', () => {
    assert.equal(formatMoney(-22), '-$22')
    assert.equal(formatMoney(-112.5), '-$112.50')
  })

  test('el ruido de punto flotante no inventa ni pierde centavos', () => {
    assert.equal(formatMoney(0.1 + 0.2), '$0.30')
    assert.equal(formatMoney(100.00000000001), '$100')
    assert.equal(formatMoney(1.999), '$2')
  })

  test('respeta la moneda pedida', () => {
    assert.match(formatMoney(10, 'USD'), /^USD\s10$/)
    assert.match(formatMoney(10.5, 'USD'), /^USD\s10\.50$/)
  })
})
