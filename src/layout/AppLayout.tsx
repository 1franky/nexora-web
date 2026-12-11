import { useState, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import AppBar from '@mui/material/AppBar'
import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Toolbar from '@mui/material/Toolbar'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme, type Theme } from '@mui/material/styles'
import DashboardIcon from '@mui/icons-material/Dashboard'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import EventRepeatIcon from '@mui/icons-material/EventRepeat'
import SavingsIcon from '@mui/icons-material/Savings'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import AssessmentIcon from '@mui/icons-material/Assessment'
import CategoryIcon from '@mui/icons-material/Category'
import NotificationsIcon from '@mui/icons-material/Notifications'
import SettingsIcon from '@mui/icons-material/Settings'
import LogoutIcon from '@mui/icons-material/Logout'
import GridViewIcon from '@mui/icons-material/GridView'
import { useAuth } from '../auth/AuthContext'
import { listNotifications } from '../api/notificationsApi'
import { listAccounts } from '../api/accountsApi'
import Fab from '../components/ui/Fab'
import TransactionFormDialog from '../components/transactions/TransactionFormDialog'
import FloatingBottomNav, { type BottomNavItem } from '../components/ui/FloatingBottomNav'
import { layout } from '../theme/tokens'
import ThemeModeSwitch from './ThemeModeSwitch'

interface NavDestination {
  to: string
  labelKey: string
  icon: ReactNode
  /** Va en la barra inferior de móvil; el resto queda bajo "Más". */
  inBottomBar?: boolean
}

const NAV_ITEMS: readonly NavDestination[] = [
  { to: '/', labelKey: 'nav.dashboard', icon: <DashboardIcon />, inBottomBar: true },
  { to: '/transactions', labelKey: 'nav.transactions', icon: <SwapHorizIcon />, inBottomBar: true },
  { to: '/credit-cards', labelKey: 'nav.creditCards', icon: <CreditCardIcon />, inBottomBar: true },
  { to: '/reports', labelKey: 'nav.reports', icon: <AssessmentIcon />, inBottomBar: true },
  { to: '/accounts', labelKey: 'nav.accounts', icon: <AccountBalanceIcon /> },
  { to: '/scheduled-charges', labelKey: 'nav.scheduledCharges', icon: <EventRepeatIcon /> },
  { to: '/savings-goals', labelKey: 'nav.savingsGoals', icon: <SavingsIcon /> },
  { to: '/invoices', labelKey: 'nav.invoices', icon: <ReceiptLongIcon /> },
  { to: '/categories', labelKey: 'nav.categories', icon: <CategoryIcon /> },
  { to: '/notifications', labelKey: 'nav.notifications', icon: <NotificationsIcon /> },
]

const SETTINGS: NavDestination = { to: '/settings', labelKey: 'nav.settings', icon: <SettingsIcon /> }

const MORE_ITEMS = [...NAV_ITEMS.filter((item) => !item.inBottomBar), SETTINGS]

/** Ítem activo en píldora violeta tenue. */
const navItemSx = (theme: Theme) => ({
  borderRadius: 999,
  mx: 1.5,
  my: 0.25,
  color: theme.palette.text.secondary,
  '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 40 },
  '& .MuiListItemText-primary': { fontWeight: 500 },
  '&.active': {
    bgcolor: theme.palette.nexora.primarySoft,
    color: theme.palette.nexora.onPrimarySoft,
    '& .MuiListItemText-primary': { fontWeight: 600 },
  },
})

function NavList({ items, unreadCount, onNavigate }: { items: readonly NavDestination[]; unreadCount: number; onNavigate?: () => void }) {
  const { t } = useTranslation('common')
  return (
    <List>
      {items.map((item) => (
        <ListItemButton key={item.to} component={NavLink} to={item.to} end={item.to === '/'} onClick={onNavigate} sx={navItemSx}>
          <ListItemIcon>
            <Badge badgeContent={item.to === '/notifications' ? unreadCount : 0} color="error">
              {item.icon}
            </Badge>
          </ListItemIcon>
          <ListItemText primary={t(item.labelKey)} />
        </ListItemButton>
      ))}
    </List>
  )
}

export default function AppLayout() {
  const { t } = useTranslation('common')
  const { user, logout } = useAuth()
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))
  const { pathname } = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)
  const [newMovementOpen, setNewMovementOpen] = useState(false)
  // Solo se piden al abrir el diálogo del FAB; misma queryKey que Cuentas/Movimientos.
  const { data: accounts = [] } = useQuery({ queryKey: ['accounts'], queryFn: listAccounts, enabled: newMovementOpen })

  // Compartida con NotificationsPage (misma queryKey): entrar a esa página
  // no dispara una segunda consulta, solo reusa/actualiza este mismo caché.
  const { data: notifications } = useQuery({ queryKey: ['notifications'], queryFn: () => listNotifications() })
  const unreadCount = notifications?.filter((n) => n.status === 'UNREAD').length ?? 0

  const inMoreSection = MORE_ITEMS.some((item) => pathname.startsWith(item.to))
  const bottomItems: BottomNavItem[] = [
    ...NAV_ITEMS.filter((item) => item.inBottomBar).map((item) => ({
      key: item.to,
      to: item.to,
      end: item.to === '/',
      label: t(item.labelKey),
      icon: item.icon,
    })),
    {
      key: 'more',
      label: t('nav.more'),
      icon: <GridViewIcon />,
      onClick: () => setMoreOpen(true),
      active: moreOpen || inMoreSection,
      badge: unreadCount,
    },
  ]

  const brand = (
    <Typography variant="h6" component="div" color="primary">
      {t('app.name')}
    </Typography>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100%', bgcolor: 'background.default' }}>
      <AppBar position="fixed" sx={{ width: { md: `calc(100% - ${layout.drawerWidth}px)` }, ml: { md: `${layout.drawerWidth}px` } }}>
        <Toolbar sx={{ gap: 1 }}>
          {!isDesktop && brand}
          <Typography variant="body1" sx={{ flexGrow: 1, textAlign: 'right', fontWeight: 500, color: 'text.secondary' }} noWrap>
            {user?.displayName}
          </Typography>
          <ThemeModeSwitch />
          <Tooltip title={t('nav.logout')}>
            <IconButton color="inherit" onClick={() => logout()} aria-label={t('nav.logout')}>
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {isDesktop ? (
        <Drawer variant="permanent" sx={{ width: layout.drawerWidth, flexShrink: 0, '& .MuiDrawer-paper': { width: layout.drawerWidth } }}>
          <Toolbar sx={{ px: 3 }}>{brand}</Toolbar>
          <NavList items={NAV_ITEMS} unreadCount={unreadCount} />
          <Box sx={{ mt: 'auto', pb: 1 }}>
            <NavList items={[SETTINGS]} unreadCount={0} />
          </Box>
        </Drawer>
      ) : (
        <>
          <FloatingBottomNav items={bottomItems} aria-label={t('nav.mainNavigation')} />
          <Drawer
            anchor="bottom"
            open={moreOpen}
            onClose={() => setMoreOpen(false)}
            sx={{ '& .MuiDrawer-paper': { borderTopLeftRadius: 24, borderTopRightRadius: 24, pb: 2 } }}
          >
            <NavList items={MORE_ITEMS} unreadCount={unreadCount} onNavigate={() => setMoreOpen(false)} />
          </Drawer>
        </>
      )}

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
        <Toolbar />
        <Box sx={{ p: { xs: 2, sm: 3 }, pb: { xs: `${layout.bottomNavClearance + 16}px`, md: 3 } }}>
          <Outlet />
        </Box>
      </Box>

      <Fab aria-label={t('ui.newMovement')} onClick={() => setNewMovementOpen(true)} />
      <TransactionFormDialog
        open={newMovementOpen}
        accounts={accounts.filter((account) => account.status === 'ACTIVE')}
        onClose={() => setNewMovementOpen(false)}
      />
    </Box>
  )
}
