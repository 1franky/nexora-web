import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteTransaction, type Transaction } from '../../api/transactionsApi'
import { getApiErrorMessage } from '../../api/apiError'
import ConfirmDialog from '../common/ConfirmDialog'

interface DeleteTransactionDialogProps {
  transaction: Transaction | null
  onClose: () => void
}

/** Confirmación para borrar un movimiento; al borrar refresca cuentas, movimientos e Inicio. */
export default function DeleteTransactionDialog({ transaction, onClose }: DeleteTransactionDialogProps) {
  const { t } = useTranslation('transactions')
  const queryClient = useQueryClient()
  const [error, setError] = useState<string | null>(null)
  const close = () => {
    setError(null)
    onClose()
  }

  const mutation = useMutation({
    mutationFn: deleteTransaction,
    onSuccess: () => {
      for (const key of ['accounts', 'transactions', 'dashboard']) queryClient.invalidateQueries({ queryKey: [key] })
      close()
    },
    onError: (err) => setError(getApiErrorMessage(err, t('common:errors.generic'))),
  })

  const name = transaction ? transaction.description || transaction.merchant || t(`types.${transaction.type}`) : ''

  return (
    <ConfirmDialog
      open={transaction !== null}
      title={t('deleteDialog.title')}
      description={t('deleteDialog.description', { description: name })}
      error={error}
      loading={mutation.isPending}
      onCancel={close}
      onConfirm={() => transaction && mutation.mutate(transaction.id)}
    />
  )
}
