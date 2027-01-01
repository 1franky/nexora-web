import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import {
  getNotificationPreferences,
  updateNotificationPreferences,
  type NotificationPreference,
  type NotificationPreferences,
} from '../../api/notificationPreferencesApi'

const QUERY_KEY = ['notificationPreferences']
const CHANNELS = ['pushEnabled', 'emailEnabled'] as const

/** Interruptores de push y email por categoría, embebidos en Configuración (W16). */
export default function NotificationPreferencesSection() {
  const { t } = useTranslation('settings')
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: QUERY_KEY, queryFn: getNotificationPreferences })

  const mutation = useMutation({
    mutationFn: (preference: NotificationPreference) => updateNotificationPreferences([preference]),
    // En serie: cada petición manda los dos canales de la categoría y el orden de llegada importa.
    scope: { id: 'notificationPreferences' },
    onMutate: async (preference) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEY })
      queryClient.setQueryData<NotificationPreferences>(QUERY_KEY, (current) =>
        current && {
          ...current,
          preferences: current.preferences.map((item) => (item.category === preference.category ? preference : item)),
        },
      )
    },
    // Vuelve a lo que de verdad quedó guardado, tanto si salió bien como si falló.
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
  })

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress size={28} />
      </Box>
    )
  }
  if (!data) return <Alert severity="error">{t('notifications.loadError')}</Alert>

  return (
    <Stack spacing={2}>
      {mutation.isError && <Alert severity="error">{t('notifications.saveError')}</Alert>}
      {data.pushDeviceCount === 0 && <Alert severity="info">{t('notifications.noDevices')}</Alert>}
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t('notifications.category')}</TableCell>
            {CHANNELS.map((channel) => (
              <TableCell key={channel} align="center">
                {t(`notifications.${channel}`)}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.preferences.map((preference) => {
            const label = t(`notifications.categories.${preference.category}`)
            return (
              <TableRow key={preference.category}>
                <TableCell component="th" scope="row">
                  {label}
                </TableCell>
                {CHANNELS.map((channel) => (
                  <TableCell key={channel} align="center">
                    <Switch
                      checked={preference[channel]}
                      onChange={(_, checked) => mutation.mutate({ ...preference, [channel]: checked })}
                      slotProps={{ input: { 'aria-label': `${label}: ${t(`notifications.${channel}`)}` } }}
                    />
                  </TableCell>
                ))}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Stack>
  )
}
