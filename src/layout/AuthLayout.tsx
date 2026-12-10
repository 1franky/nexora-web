import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet'
import { useTranslation } from 'react-i18next'
import { linearGradient, onGradient, radii } from '../theme/tokens'

/**
 * Marco de las pantallas sin sesión (login, registro, recuperación): marca con
 * el degradado de la tarjeta hero y el formulario en una tarjeta del tema.
 */
export default function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  const { t } = useTranslation('common')

  return (
    <Box
      component="main"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        bgcolor: 'background.default',
        px: 2,
        py: 4,
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 420 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, mb: 3 }}>
          <Box
            aria-hidden
            sx={(theme) => ({
              width: 48,
              height: 48,
              display: 'grid',
              placeItems: 'center',
              borderRadius: `${radii.iconTile}px`,
              color: onGradient,
              background: linearGradient(theme.palette.nexora.heroGradient),
            })}
          >
            <AccountBalanceWalletIcon />
          </Box>
          <Typography variant="h5" component="p" sx={{ fontWeight: 700 }}>
            {t('app.name')}
          </Typography>
        </Box>
        <Card>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Typography variant="h5" component="h1" sx={{ fontWeight: 700, mb: 2.5 }}>
              {title}
            </Typography>
            {children}
          </CardContent>
        </Card>
      </Box>
    </Box>
  )
}
