import type { ReactNode } from 'react'
import MuiFab from '@mui/material/Fab'
import AddIcon from '@mui/icons-material/Add'
import { layout } from '../../theme/tokens'

interface FabProps {
  'aria-label': string
  onClick: () => void
  icon?: ReactNode
}

/** Botón flotante circular violeta; en móvil queda por encima de la barra inferior flotante. */
export default function Fab({ icon = <AddIcon />, ...rest }: FabProps) {
  return (
    <MuiFab
      color="primary"
      {...rest}
      sx={{ position: 'fixed', right: 20, bottom: { xs: layout.bottomNavClearance, md: 24 }, zIndex: (theme) => theme.zIndex.speedDial }}
    >
      {icon}
    </MuiFab>
  )
}
