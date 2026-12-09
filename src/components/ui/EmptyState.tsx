import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { radii } from '../../theme/tokens'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

/** Estado vacío: ícono en cuadro violeta tenue, título, texto y acción opcional. */
export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <Box sx={{ py: 5, px: 2, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
      {icon && (
        <Box
          aria-hidden
          sx={(theme) => ({
            width: 56,
            height: 56,
            mb: 1,
            display: 'grid',
            placeItems: 'center',
            borderRadius: `${radii.iconTile}px`,
            bgcolor: theme.palette.nexora.primarySoft,
            color: theme.palette.nexora.onPrimarySoft,
          })}
        >
          {icon}
        </Box>
      )}
      <Typography variant="subtitle1" component="p">
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 360 }}>
          {description}
        </Typography>
      )}
      {action && <Box sx={{ mt: 1.5 }}>{action}</Box>}
    </Box>
  )
}
