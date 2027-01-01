import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import NotificationsIcon from '@mui/icons-material/Notifications'
import PaletteIcon from '@mui/icons-material/Palette'
import PersonIcon from '@mui/icons-material/Person'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import TranslateIcon from '@mui/icons-material/Translate'
import { useAuth } from '../auth/AuthContext'
import { useThemeMode, type ThemeMode } from '../theme/ThemeModeContext'
import NotificationPreferencesSection from '../components/notifications/NotificationPreferencesSection'
import SatConnectionSection from '../components/sat/SatConnectionSection'
import PageHeader from '../components/ui/PageHeader'
import SegmentedControl from '../components/ui/SegmentedControl'
import { radii } from '../theme/tokens'

const THEME_OPTIONS: ThemeMode[] = ['light', 'dark']

export default function SettingsPage() {
  const { t } = useTranslation('settings')
  const { user } = useAuth()
  const { mode, setMode } = useThemeMode()

  const themeOptions = THEME_OPTIONS.map((option) => ({ value: option, label: t(`common:theme.${option}`) }))

  return (
    <Box>
      <PageHeader title={t('title')} />

      <Stack spacing={3} sx={{ maxWidth: 640 }}>
        <SectionCard icon={<PersonIcon />} title={t('account.heading')}>
          <Stack spacing={1.5}>
            <Field label={t('account.name')} value={user?.displayName ?? '—'} />
            <Field label={t('account.email')} value={user?.email ?? '—'} />
          </Stack>
        </SectionCard>

        <SectionCard icon={<PaletteIcon />} title={t('appearance.heading')} subtitle={t('appearance.subtitle')}>
          <Box sx={{ maxWidth: 320 }}>
            <SegmentedControl<ThemeMode> options={themeOptions} value={mode} onChange={setMode} aria-label={t('appearance.heading')} />
          </Box>
        </SectionCard>

        <SectionCard icon={<NotificationsIcon />} title={t('notifications.heading')} subtitle={t('notifications.subtitle')}>
          <NotificationPreferencesSection />
        </SectionCard>

        <SectionCard icon={<TranslateIcon />} title={t('language.heading')} subtitle={t('language.subtitle')}>
          <TextField select value="es" disabled fullWidth size="small" sx={{ maxWidth: 240 }}>
            <MenuItem value="es">Español</MenuItem>
          </TextField>
        </SectionCard>

        <SectionCard icon={<ReceiptLongIcon />} title={t('sat:connection.heading')} subtitle={t('sat:connection.subtitle')}>
          <SatConnectionSection />
        </SectionCard>
      </Stack>
    </Box>
  )
}

function SectionCard({ icon, title, subtitle, children }: { icon: ReactNode; title: string; subtitle?: string; children: ReactNode }) {
  return (
    <Card>
      <CardContent>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, mb: 2 }}>
          <Box
            aria-hidden
            sx={(theme) => ({
              width: 40,
              height: 40,
              flexShrink: 0,
              display: 'grid',
              placeItems: 'center',
              borderRadius: `${radii.iconTile}px`,
              bgcolor: theme.palette.nexora.primarySoft,
              color: theme.palette.nexora.onPrimarySoft,
            })}
          >
            {icon}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1" component="h2">
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {subtitle}
              </Typography>
            )}
          </Box>
        </Stack>
        {children}
      </CardContent>
    </Card>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography variant="body1" sx={{ overflowWrap: 'anywhere' }}>
        {value}
      </Typography>
    </Box>
  )
}
