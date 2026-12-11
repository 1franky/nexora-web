import { Link as RouterLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { alpha, type Theme } from '@mui/material/styles'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import DoneAllIcon from '@mui/icons-material/DoneAll'
import EventBusyIcon from '@mui/icons-material/EventBusy'
import EventRepeatIcon from '@mui/icons-material/EventRepeat'
import NotificationsIcon from '@mui/icons-material/Notifications'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import SavingsIcon from '@mui/icons-material/Savings'
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked'
import {
  listNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type Notification,
  type NotificationType,
} from '../api/notificationsApi'
import { getApiErrorMessage } from '../api/apiError'
import { formatDateShort } from '../components/dataviz/format'
import CircleIconButton from '../components/ui/CircleIconButton'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import PillButton from '../components/ui/PillButton'
import ResponsiveLabel from '../components/ui/ResponsiveLabel'
import { radii } from '../theme/tokens'

const TILE_TONES: Record<'unread' | 'warning' | 'read', (theme: Theme) => { bgcolor: string; color: string }> = {
  unread: (theme) => ({ bgcolor: theme.palette.nexora.primarySoft, color: theme.palette.nexora.onPrimarySoft }),
  warning: (theme) => ({ bgcolor: alpha(theme.palette.nexora.warning, 0.16), color: theme.palette.warning.main }),
  read: (theme) => ({ bgcolor: theme.palette.nexora.surfaceMuted, color: theme.palette.text.disabled }),
}

function iconFor(type: NotificationType) {
  if (type === 'INSTALLMENT_DUE') return <CalendarMonthIcon />
  if (type === 'SCHEDULED_CHARGE_POSTED') return <EventRepeatIcon />
  if (type === 'SCHEDULED_CHARGE_FAILED') return <EventBusyIcon />
  if (type === 'SAVINGS_CONTRIBUTION_DUE' || type === 'SAVINGS_CONTRIBUTION_DUE_SOON') return <SavingsIcon />
  if (type === 'SAVINGS_GOAL_COMPLETED') return <EmojiEventsIcon />
  if (type === 'PAYMENT_DUE' || type === 'PAYMENT_DUE_SOON' || type === 'PAYMENT_OVERDUE') return <CreditCardIcon />
  return <NotificationsIcon />
}

export default function NotificationsPage() {
  const { t } = useTranslation('notifications')
  const queryClient = useQueryClient()

  const { data: allNotifications, isLoading, isError } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => listNotifications(),
  })

  const unreadCount = allNotifications?.filter((n) => n.status === 'UNREAD').length ?? 0

  const markReadMutation = useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const markAllReadMutation = useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })

  return (
    <Box>
      <PageHeader
        title={
          <>
            {t('title')}
            {unreadCount > 0 && <Chip size="small" color="error" label={unreadCount} sx={{ ml: 1.5, verticalAlign: 'middle' }} />}
          </>
        }
        actions={
          <PillButton
            tone="tonal"
            startIcon={<DoneAllIcon />}
            onClick={() => markAllReadMutation.mutate()}
            disabled={unreadCount === 0 || markAllReadMutation.isPending}
            aria-label={t('markAllRead')}
          >
            <ResponsiveLabel full={t('markAllRead')} short={t('markAllReadShort')} />
          </PillButton>
        }
      />

      {markAllReadMutation.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {getApiErrorMessage(markAllReadMutation.error, t('common:errors.generic'))}
        </Alert>
      )}

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {isError && <Alert severity="error">{t('loadError')}</Alert>}

      {allNotifications && allNotifications.length === 0 && <EmptyState icon={<NotificationsIcon />} title={t('empty')} />}

      {allNotifications && allNotifications.length > 0 && (
        <Card>
          <Stack divider={<Divider flexItem />}>
            {allNotifications.map((notification) => (
              <NotificationRow
                key={notification.id}
                notification={notification}
                onMarkRead={() => markReadMutation.mutate(notification.id)}
                markingRead={markReadMutation.isPending && markReadMutation.variables === notification.id}
              />
            ))}
          </Stack>
        </Card>
      )}
    </Box>
  )
}

function NotificationRow({
  notification,
  onMarkRead,
  markingRead,
}: {
  notification: Notification
  onMarkRead: () => void
  markingRead: boolean
}) {
  const { t } = useTranslation('notifications')
  const isUnread = notification.status === 'UNREAD'
  const isScheduledCharge = notification.type === 'SCHEDULED_CHARGE_POSTED' || notification.type === 'SCHEDULED_CHARGE_FAILED'
  const isSavingsGoal = notification.type.startsWith('SAVINGS_')
  // Un cargo que no se pudo registrar quedó pausado y requiere acción del usuario: se resalta como advertencia.
  const tone = !isUnread ? 'read' : notification.type === 'SCHEDULED_CHARGE_FAILED' ? 'warning' : 'unread'

  return (
    <Stack direction="row" sx={{ alignItems: 'flex-start', gap: 1.5, px: { xs: 2, sm: 2.5 }, py: 2, bgcolor: isUnread ? 'action.hover' : 'transparent' }}>
      <Box
        aria-hidden
        sx={(theme) => ({
          width: 44,
          height: 44,
          flexShrink: 0,
          display: 'grid',
          placeItems: 'center',
          borderRadius: `${radii.iconTile}px`,
          ...TILE_TONES[tone](theme),
        })}
      >
        {iconFor(notification.type)}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Typography variant="subtitle1" component="h2" sx={{ fontWeight: isUnread ? 700 : 500 }}>
            {notification.title}
          </Typography>
          {isUnread && <Chip size="small" color="primary" label={t('unread')} />}
        </Stack>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {notification.message}
        </Typography>
        <Stack direction="row" sx={{ alignItems: 'baseline', gap: 1.5, mt: 0.5 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {formatDateShort(notification.createdAt.slice(0, 10))}
          </Typography>
          {isScheduledCharge && (
            <Link component={RouterLink} to="/scheduled-charges" variant="caption" sx={{ fontWeight: 600 }}>
              {t('scheduledCharges:notifications.viewLink')}
            </Link>
          )}
          {isSavingsGoal && (
            <Link
              component={RouterLink}
              // SAVINGS_GOAL_COMPLETED apunta a la meta; los recordatorios, al periodo (sin ruta propia): a la lista.
              to={notification.type === 'SAVINGS_GOAL_COMPLETED' && notification.relatedEntityId ? `/savings-goals/${notification.relatedEntityId}` : '/savings-goals'}
              variant="caption"
              sx={{ fontWeight: 600 }}
            >
              {t('savingsGoals:notifications.viewLink')}
            </Link>
          )}
        </Stack>
      </Box>
      {isUnread && (
        <Tooltip title={t('markRead')}>
          <span>
            <CircleIconButton tone="muted" size={36} onClick={onMarkRead} disabled={markingRead} aria-label={t('markRead')}>
              <RadioButtonUncheckedIcon fontSize="small" />
            </CircleIconButton>
          </span>
        </Tooltip>
      )}
    </Stack>
  )
}
