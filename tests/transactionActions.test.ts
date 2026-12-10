/** Qué se puede hacer con un movimiento desde la lista de Movimientos. */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { canDelete, canEdit, canEditCardPurchase } from '../src/components/transactions/transactionActions.ts'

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

describe('canEditCardPurchase', () => {
  const plans = new Set(['plan-tx'])

  test('una compra suelta de la tarjeta se edita desde su detalle', () => {
    assert.equal(canEditCardPurchase({ id: 'tx-1', type: 'CREDIT_CARD_PURCHASE' }, plans), true)
  })

  test('la compra de un plan MSI/MCI se edita desde su plan', () => {
    assert.equal(canEditCardPurchase({ id: 'plan-tx', type: 'CREDIT_CARD_PURCHASE' }, plans), false)
  })

  test('los pagos de tarjeta no se editan', () => {
    assert.equal(canEditCardPurchase({ id: 'tx-2', type: 'CREDIT_CARD_PAYMENT' }, plans), false)
  })
})
