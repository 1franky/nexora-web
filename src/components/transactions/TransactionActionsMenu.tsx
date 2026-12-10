import { useTranslation } from 'react-i18next'
import ListItemIcon from '@mui/material/ListItemIcon'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import type { Transaction } from '../../api/transactionsApi'
import { canEdit } from './transactionActions'

export interface ActionsTarget {
  transaction: Transaction
  anchor: HTMLElement
}

interface TransactionActionsMenuProps {
  target: ActionsTarget | null
  onClose: () => void
  onEdit: (transaction: Transaction) => void
  onDelete: (transaction: Transaction) => void
}

/** Menú de una fila de movimiento: Editar (si aplica) y Eliminar. */
export default function TransactionActionsMenu({ target, onClose, onEdit, onDelete }: TransactionActionsMenuProps) {
  const { t } = useTranslation('transactions')
  const pick = (action: (transaction: Transaction) => void) => () => {
    if (target) action(target.transaction)
    onClose()
  }

  return (
    <Menu anchorEl={target?.anchor} open={target !== null} onClose={onClose}>
      {target && canEdit(target.transaction.type) && (
        <MenuItem onClick={pick(onEdit)}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          {t('common:actions.edit')}
        </MenuItem>
      )}
      <MenuItem onClick={pick(onDelete)}>
        <ListItemIcon>
          <DeleteIcon fontSize="small" />
        </ListItemIcon>
        {t('common:actions.delete')}
      </MenuItem>
    </Menu>
  )
}
