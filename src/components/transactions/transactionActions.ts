/** Qué se puede hacer con un movimiento desde Movimientos. Puro (node --test). */

/** Editar solo aplica a lo que el diálogo "Nuevo movimiento" crea; transferencias se editan borrando/recreando. */
const EDITABLE_TYPES = new Set(['INCOME', 'EXPENSE'])
/** Compra/pago de tarjeta se gestionan desde el detalle de la tarjeta, no desde aquí. */
const DELETABLE_TYPES = new Set(['INCOME', 'EXPENSE', 'TRANSFER'])

export const canEdit = (type: string) => EDITABLE_TYPES.has(type)
/** Todo lo editable también se borra: si no se puede borrar, la fila no abre acciones. */
export const canDelete = (type: string) => DELETABLE_TYPES.has(type)

/** En el detalle de tarjeta: compras sueltas sí; las de un plan MSI/MCI se editan desde su plan (montos/cuotas). */
export function canEditCardPurchase(transaction: { id: string; type: string }, planTransactionIds: ReadonlySet<string>): boolean {
  return transaction.type === 'CREDIT_CARD_PURCHASE' && !planTransactionIds.has(transaction.id)
}
