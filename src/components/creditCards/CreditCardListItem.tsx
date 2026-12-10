import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import EditIcon from '@mui/icons-material/Edit'
import ScheduleIcon from '@mui/icons-material/Schedule'
import type { CreditCard } from '../../api/creditCardsApi'
import CircleIconButton from '../ui/CircleIconButton'
import CreditCardVisual from '../ui/CreditCardVisual'
import { radii } from '../../theme/tokens'
import { formatDateShort, formatMoney } from '../dataviz/format'
import { daysUntil } from '../dashboard/homeMetrics'
import { useDueText } from './useDueText'

interface CreditCardListItemProps {
  card: CreditCard
  today: string
  onOpen: () => void
  onEdit: () => void
}

/** Una tarjeta de la lista: la tarjeta física (abre el detalle) y debajo vencimiento, corte/pago, deuda y editar. */
export default function CreditCardListItem({ card, today, onOpen, onEdit }: CreditCardListItemProps) {
  const { t } = useTranslation('creditCards')
  const dueText = useDueText()
  const money = (value: number) => formatMoney(value, card.currency)
  const archived = card.status === 'ARCHIVED'

  return (
    <Box sx={{ opacity: archived ? 0.6 : 1 }}>
      <ButtonBase onClick={onOpen} aria-label={t('openCard', { name: card.name })} sx={{ display: 'block', width: '100%', textAlign: 'left', borderRadius: `${radii.card}px` }}>
        <CreditCardVisual
          id={card.id}
          name={card.name}
          bank={card.bank}
          last4={card.last4}
          available={money(card.availableCredit)}
          used={money(card.currentDebt)}
          limit={money(card.creditLimit)}
          usedAmount={card.currentDebt}
          creditLimit={card.creditLimit}
        />
      </ButtonBase>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, mt: 1.5, px: 0.5 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" sx={{ gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
            {archived && <Chip size="small" label={t('archived')} />}
            {!archived && card.currentDebt > 0 && (
              <Chip size="small" icon={<ScheduleIcon />} label={dueText(daysUntil(today, card.nextPaymentDueDate))} />
            )}
          </Stack>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('cutAndPay', { closingDay: card.closingDay, date: formatDateShort(card.nextPaymentDueDate) })}
          </Typography>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('debt')}
          </Typography>
          <Typography variant="amount" component="p" sx={{ fontWeight: 700 }}>
            {money(card.currentDebt)}
          </Typography>
        </Box>
        <CircleIconButton size={40} aria-label={t('editCard', { name: card.name })} onClick={onEdit}>
          <EditIcon fontSize="small" />
        </CircleIconButton>
      </Stack>
    </Box>
  )
}
