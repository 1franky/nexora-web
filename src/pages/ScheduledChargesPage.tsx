import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import AddIcon from '@mui/icons-material/Add'
import EventRepeatIcon from '@mui/icons-material/EventRepeat'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import PillButton from '../components/ui/PillButton'
import ResponsiveLabel from '../components/ui/ResponsiveLabel'
import ScheduledChargeFormDialog from '../components/scheduledCharges/ScheduledChargeFormDialog'
import ScheduledChargesList from '../components/scheduledCharges/ScheduledChargesList'
import { useScheduledCharges } from '../components/scheduledCharges/useScheduledCharges'

/** Cargos programados de todas las cuentas (W13, plan-cargos-programados.md sección 6). */
export default function ScheduledChargesPage() {
  const { t } = useTranslation('scheduledCharges')
  const [createOpen, setCreateOpen] = useState(false)
  const { data: charges, isLoading, isError } = useScheduledCharges()

  return (
    <Box>
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        actions={
          <PillButton startIcon={<AddIcon />} onClick={() => setCreateOpen(true)} aria-label={t('newCharge')}>
            <ResponsiveLabel full={t('newCharge')} short={t('newChargeShort')} />
          </PillButton>
        }
      />

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {isError && <Alert severity="error">{t('loadError')}</Alert>}

      {charges && charges.length === 0 && <EmptyState icon={<EventRepeatIcon />} title={t('empty')} />}

      {charges && charges.length > 0 && <ScheduledChargesList charges={charges} />}

      <ScheduledChargeFormDialog open={createOpen} charge={null} onClose={() => setCreateOpen(false)} />
    </Box>
  )
}
