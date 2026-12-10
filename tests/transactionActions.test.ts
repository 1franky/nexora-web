/** Qué se puede hacer con un movimiento desde la lista de Movimientos. */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { canDelete, canEdit } from '../src/components/transactions/transactionActions.ts'

describe('acciones de un movimiento', () => {
  test('ingresos y gastos se editan y se borran', () => {
    for (const type of ['INCOME', 'EXPENSE']) {
      assert.equal(canEdit(type), true)
      assert.equal(canDelete(type), true)
    }
  })

  test('una transferencia solo se borra (se edita borrando y recreando)', () => {
    assert.equal(canEdit('TRANSFER'), false)
    assert.equal(canDelete('TRANSFER'), true)
  })

  test('compras y pagos de tarjeta se gestionan desde la tarjeta', () => {
    for (const type of ['CREDIT_CARD_PURCHASE', 'CREDIT_CARD_PAYMENT', 'REFUND', 'ADJUSTMENT']) {
      assert.equal(canEdit(type), false)
      assert.equal(canDelete(type), false)
    }
  })
})
