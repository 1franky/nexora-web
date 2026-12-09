import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import type { Theme } from '@mui/material/styles'

export interface BottomNavItem {
  key: string
  label: string
  icon: ReactNode
  /** Destino; si no hay, el ítem es un botón (`onClick`, `active`). */
  to?: string
  /** Solo marca activo con la ruta exacta (para "/"). */
  end?: boolean
  onClick?: () => void
  active?: boolean
  badge?: number
}

interface FloatingBottomNavProps {
  items: readonly BottomNavItem[]
  'aria-label': string
}

const activeStyle = (theme: Theme) => ({
  color: theme.palette.primary.main,
  '&::after': { transform: 'translateX(-50%) scaleX(1)' },
})

const itemStyle = (theme: Theme) => ({
  position: 'relative' as const,
  flex: 1,
  flexDirection: 'column' as const,
  gap: 0.25,
  py: 1,
  borderRadius: 3,
  color: theme.palette.nexora.textSecondary,
  // Raya inferior del ítem activo.
  '&::after': {
    content: '""',
    position: 'absolute' as const,
    bottom: 2,
    left: '50%',
    width: 20,
    height: 3,
    borderRadius: 2,
    bgcolor: theme.palette.primary.main,
    transform: 'translateX(-50%) scaleX(0)',
    transition: 'transform 150ms',
  },
  '&.active, &[aria-current="page"], &[data-active="true"]': activeStyle(theme),
})

function ItemContent({ item }: { item: BottomNavItem }) {
  return (
    <>
      <Badge badgeContent={item.badge} color="error" max={99}>
        {item.icon}
      </Badge>
      <Typography variant="caption" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
        {item.label}
      </Typography>
    </>
  )
}

/** Barra inferior flotante (móvil): esquinas redondeadas, ítem activo violeta con raya inferior. */
export default function FloatingBottomNav({ items, ...rest }: FloatingBottomNavProps) {
  return (
    <Box
      component="nav"
      aria-label={rest['aria-label']}
      sx={(theme) => ({
        position: 'fixed',
        left: 12,
        right: 12,
        bottom: 12,
        zIndex: theme.zIndex.appBar,
        display: 'flex',
        p: 0.75,
        borderRadius: 6,
        bgcolor: theme.palette.nexora.surfaceRaised,
        boxShadow: theme.palette.mode === 'dark' ? 'none' : '0 8px 32px rgba(20,21,26,.12)',
        border: theme.palette.mode === 'dark' ? `1px solid ${theme.palette.nexora.outline}` : 'none',
      })}
    >
      {items.map((item) =>
        item.to ? (
          <ButtonBase key={item.key} component={NavLink} to={item.to} end={item.end} sx={itemStyle}>
            <ItemContent item={item} />
          </ButtonBase>
        ) : (
          <ButtonBase key={item.key} onClick={item.onClick} data-active={item.active} aria-expanded={item.active} sx={itemStyle}>
            <ItemContent item={item} />
          </ButtonBase>
        ),
      )}
    </Box>
  )
}
