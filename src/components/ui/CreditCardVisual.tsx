import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ContactlessIcon from '@mui/icons-material/Contactless'
import ProgressBar from './ProgressBar'
import { progressOf } from './progress'
import { linearGradient, onGradient, radii } from '../../theme/tokens'
import { cardGradientFor } from '../creditCards/cardsSummary'

interface CreditCardVisualProps {
  /** Id de la tarjeta: decide el degradado de forma estable. */
  id: string
  name: string
  bank: string
  last4: string
  /** Montos ya formateados en la moneda de la tarjeta. */
  available: string
  used: string
  limit: string
  /** Para la barra de crédito usado. */
  usedAmount: number
  creditLimit: number
  /** Clave de degradado guardada, si algún día el API la ofrece (hoy no existe). */
  gradientKey?: string | null
  /** Chip dorado (vista de detalle). */
  showChip?: boolean
}

const label = { opacity: 0.8, fontSize: '0.75rem' } as const

/** Tarjeta de crédito como tarjeta física: degradado propio, disponible / usado y barra. */
export default function CreditCardVisual(props: CreditCardVisualProps) {
  const { t } = useTranslation('common')
  const gradient = cardGradientFor(props.id, props.gradientKey)
  const { percent } = progressOf(props.usedAmount, props.creditLimit)

  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: `${radii.card}px`,
        p: 2.5,
        color: onGradient,
        background: linearGradient(gradient.colors),
        aspectRatio: '1.7',
        maxWidth: 420,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography sx={{ ...label, letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700 }}>{t('ui.credit')}</Typography>
          <Typography variant="h6" component="p">
            {props.name}
          </Typography>
          <Typography sx={label}>
            {props.bank} •••• {props.last4}
          </Typography>
        </Box>
        <ContactlessIcon aria-hidden sx={{ opacity: 0.9 }} />
      </Stack>
      {props.showChip && (
        <Box aria-hidden sx={{ width: 42, height: 32, borderRadius: '6px', background: 'linear-gradient(135deg, #F5D77A, #C9A23F)' }} />
      )}
      <Box>
        <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 1 }}>
          <Box>
            <Typography sx={label}>{t('ui.available')}</Typography>
            <Typography variant="amount" component="p" sx={{ fontSize: '1.25rem', fontWeight: 700 }}>
              {props.available}
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography sx={label}>{t('ui.usedPercent', { percent })}</Typography>
            <Typography variant="amount" component="p">
              {props.used} / {props.limit}
            </Typography>
          </Box>
        </Stack>
        <ProgressBar used={props.usedAmount} total={props.creditLimit} height={8} color={onGradient} trackColor="rgba(255,255,255,0.25)" />
      </Box>
    </Box>
  )
}
