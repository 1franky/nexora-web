/** Título y "método" (categoría · cuenta) de cada fila de Movimientos. */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { rowText } from '../src/components/transactions/rowText.ts'

const base = { description: null, merchant: null, balanceEffect: -100 }

describe('rowText', () => {
  test('el título es la descripción y el método, categoría · cuenta', () => {
    assert.deepEqual(rowText({ ...base, description: 'Tacos' }, { category: 'Comidas', account: 'Efectivo', typeLabel: 'Gasto' }), {
      title: 'Tacos',
      method: 'Comidas · Efectivo',
    })
  })

  test('sin descripción usa el comercio, luego la categoría y al final el tipo', () => {
    assert.equal(rowText({ ...base, merchant: 'OXXO' }, { category: 'Comidas', typeLabel: 'Gasto' }).title, 'OXXO')
    assert.equal(rowText(base, { category: 'Comidas', typeLabel: 'Gasto' }).title, 'Comidas')
    assert.equal(rowText(base, { typeLabel: 'Gasto' }).title, 'Gasto')
  })

  test('si la categoría ya es el título no se repite en el método', () => {
    assert.equal(rowText(base, { category: 'Comidas', account: 'Efectivo', typeLabel: 'Gasto' }).method, 'Efectivo')
  })

  test('una salida a otra cuenta se lee origen → destino', () => {
    assert.equal(rowText(base, { account: 'Nu', counterAccount: 'BBVA', typeLabel: 'Transferencia' }).method, 'Nu → BBVA')
  })

  test('una entrada desde otra cuenta también se lee origen → destino', () => {
    assert.equal(rowText({ ...base, balanceEffect: 100 }, { account: 'Nu', counterAccount: 'BBVA', typeLabel: 'Transferencia' }).method, 'BBVA → Nu')
  })

  test('solo un efecto negativo es salida: centavos de entrada o cero se leen como entrada', () => {
    const names = { account: 'Nu', counterAccount: 'BBVA', typeLabel: 'Transferencia' }
    assert.equal(rowText({ ...base, balanceEffect: 0.5 }, names).method, 'BBVA → Nu')
    assert.equal(rowText({ ...base, balanceEffect: 0 }, names).method, 'BBVA → Nu')
    assert.equal(rowText({ ...base, balanceEffect: -0.5 }, names).method, 'Nu → BBVA')
  })

  test('sin nombres conocidos el método queda vacío', () => {
    assert.equal(rowText(base, { typeLabel: 'Gasto' }).method, '')
  })
})
