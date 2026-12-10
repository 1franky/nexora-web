import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import CancelIcon from '@mui/icons-material/Cancel'
import EditIcon from '@mui/icons-material/Edit'
import EventRepeatIcon from '@mui/icons-material/EventRepeat'
import PauseIcon from '@mui/icons-material/Pause'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import type { ScheduledCharge, ScheduledChargeStatus } from '../../api/scheduledChargesApi'
import { getApiErrorMessage } from '../../api/apiError'
import { formatCurrencyIn, formatDateWithYear } from '../dataviz/format'
import ConfirmDialog from '../common/ConfirmDialog'
import CategoryIconTile from '../ui/CategoryIconTile'
import CircleIconButton from '../ui/CircleIconButton'
import ScheduledChargeFormDialog from './ScheduledChargeFormDialog'
import { describeFrequency, monthNameEs } from './schedule'
import { useCancelScheduledCharge, usePauseScheduledCharge, useResumeScheduledCharge } from './useScheduledCharges'

const STATUS_COLORS: Record<ScheduledChargeStatus, 'success' | 'warning' | 'default'> = {
  ACTIVE: 'success',
  PAUSED: 'warning',
  FINISHED: 'default',
  CANCELLED: 'default',
}

interface ScheduledChargesListProps {
  charges: ScheduledCharge[]
  /** En el detalle de una cuenta/tarjeta el nombre de la cuenta sobra. */
  showAccount?: boolean
}

/** Lista de cargos programados con sus acciones (pausar/reanudar/editar/cancelar). La usan la página general y el detalle de cuenta/tarjeta. */
export default function ScheduledChargesList({ charges, showAccount = true }: ScheduledChargesListProps) {
  const { t } = useTranslation('scheduledCharges')
  const [error, setError] = useState<string | null>(null)
  const [editingCharge, setEditingCharge] = useState<ScheduledCharge | null>(null)
  const [cancellingCharge, setCancellingCharge] = useState<ScheduledCharge | null>(null)
  const [cancelError, setCancelError] = useState<string | null>(null)

  const onActionError = (err: unknown) => setError(getApiErrorMessage(err, t('common:errors.generic')))
  const pauseMutation = usePauseScheduledCharge(onActionError)
  const resumeMutation = useResumeScheduledCharge(onActionError)
  const cancelMutation = useCancelScheduledCharge({
    onSuccess: () => setCancellingCharge(null),
    onError: (err) => setCancelError(getApiErrorMessage(err, t('common:errors.generic'))),
  })

  const frequencyLabel = (charge: ScheduledCharge) =>
    describeFrequency(charge, (key, params) => t(key, params), monthNameEs)

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      <Card>
        <Stack divider={<Divider flexItem />}>
          {charges.map((charge) => {
            const isClosed = charge.status === 'FINISHED' || charge.status === 'CANCELLED'
            const busy =
              (pauseMutation.isPending && pauseMutation.variables === charge.id) ||
              (resumeMutation.isPending && resumeMutation.variables === charge.id)
            const details = showAccount ? `${frequencyLabel(charge)} · ${charge.accountName}` : frequencyLabel(charge)
            return (
              <Stack
                key={charge.id}
                direction="row"
                sx={{ alignItems: 'flex-start', gap: 1.5, px: { xs: 2, sm: 2.5 }, py: 2, flexWrap: 'wrap', opacity: isClosed ? 0.6 : 1 }}
              >
                <CategoryIconTile icon={<EventRepeatIcon />} id={charge.categoryId ?? charge.id} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 1.5 }}>
                    <Typography variant="subtitle1" component="h3" noWrap>
                      {charge.name}
                    </Typography>
                    <Typography variant="amount" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {formatCurrencyIn(charge.amount, charge.currency)}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {details}
                  </Typography>
                  {charge.status === 'PAUSED' && charge.lastError && (
                    <Typography variant="caption" sx={{ color: 'warning.main', display: 'block' }}>
                      {t('pausedReason', { reason: charge.lastError })}
                    </Typography>
                  )}
                  {charge.endDate && !isClosed && (
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      {t('endsOn', { date: formatDateWithYear(charge.endDate) })}
                    </Typography>
                  )}
                  <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                    <Stack direction="row" sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Chip
                        size="small"
                        variant={charge.status === 'CANCELLED' ? 'outlined' : 'filled'}
                        color={STATUS_COLORS[charge.status]}
                        label={t(`statuses.${charge.status}`)}
                      />
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {t('nextRun', {
                          date: charge.nextRunDate && charge.status === 'ACTIVE' ? formatDateWithYear(charge.nextRunDate) : t('noNextRun'),
                        })}
                      </Typography>
                    </Stack>
                    <Stack direction="row" sx={{ gap: 1 }}>
                      {charge.status === 'ACTIVE' && (
                        <Tooltip title={t('actions.pause')}>
                          <span>
                            <CircleIconButton
                              tone="muted"
                              size={36}
                              aria-label={t('actions.pause')}
                              disabled={busy}
                              onClick={() => {
                                setError(null)
                                pauseMutation.mutate(charge.id)
                              }}
                            >
                              <PauseIcon fontSize="small" />
                            </CircleIconButton>
                          </span>
                        </Tooltip>
                      )}
                      {charge.status === 'PAUSED' && (
                        <Tooltip title={t('resumeHint')}>
                          <span>
                            <CircleIconButton
                              tone="muted"
                              size={36}
                              aria-label={t('actions.resume')}
                              disabled={busy}
                              onClick={() => {
                                setError(null)
                                resumeMutation.mutate(charge.id)
                              }}
                            >
                              <PlayArrowIcon fontSize="small" />
                            </CircleIconButton>
                          </span>
                        </Tooltip>
                      )}
                      {!isClosed && (
                        <>
                          <Tooltip title={t('actions.edit')}>
                            <span>
                              <CircleIconButton tone="muted" size={36} aria-label={t('actions.edit')} onClick={() => setEditingCharge(charge)}>
                                <EditIcon fontSize="small" />
                              </CircleIconButton>
                            </span>
                          </Tooltip>
                          <Tooltip title={t('actions.cancel')}>
                            <span>
                              <CircleIconButton
                                tone="muted"
                                danger
                                size={36}
                                aria-label={t('actions.cancel')}
                                onClick={() => {
                                  setCancelError(null)
                                  setCancellingCharge(charge)
                                }}
                              >
                                <CancelIcon fontSize="small" />
                              </CircleIconButton>
                            </span>
                          </Tooltip>
                        </>
                      )}
                    </Stack>
                  </Stack>
                </Box>
              </Stack>
            )
          })}
        </Stack>
      </Card>

      <ScheduledChargeFormDialog open={editingCharge !== null} charge={editingCharge} onClose={() => setEditingCharge(null)} />

      <ConfirmDialog
        open={cancellingCharge !== null}
        title={t('cancelDialog.title')}
        description={t('cancelDialog.description', { name: cancellingCharge?.name ?? '' })}
        confirmLabel={t('cancelDialog.confirm')}
        error={cancelError}
        loading={cancelMutation.isPending}
        onCancel={() => setCancellingCharge(null)}
        onConfirm={() => cancellingCharge && cancelMutation.mutate(cancellingCharge.id)}
      />
    </Box>
  )
}
