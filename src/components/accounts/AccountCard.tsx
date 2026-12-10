import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import EditIcon from '@mui/icons-material/Edit'
import type { Account } from '../../api/accountsApi'
import CategoryIconTile from '../ui/CategoryIconTile'
import CircleIconButton from '../ui/CircleIconButton'
import { formatCurrencyIn } from '../dataviz/format'
import { accountIcon } from './accountIcon'

interface AccountCardProps {
  account: Account
  onOpen: () => void
  onEdit: () => void
}

/** Una cuenta de la lista: abre sus movimientos; el botón de lápiz abre la edición. */
export default function AccountCard({ account, onOpen, onEdit }: AccountCardProps) {
  const { t } = useTranslation('accounts')
  const archived = account.status === 'ARCHIVED'

  return (
    <Card sx={{ height: '100%', opacity: archived ? 0.6 : 1, position: 'relative' }}>
      <Box sx={{ position: 'absolute', top: 12, right: 12, zIndex: 1 }}>
        <CircleIconButton aria-label={t('common:actions.edit')} tone="muted" size={36} onClick={onEdit}>
          <EditIcon fontSize="small" />
        </CircleIconButton>
      </Box>
      <CardActionArea onClick={onOpen} sx={{ height: '100%' }}>
        <CardContent>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, mb: 2, pr: 5 }}>
            <CategoryIconTile icon={accountIcon(account.type)} id={account.id} />
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" component="h2" noWrap>
                {account.name}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {t(`types.${account.type}`)} · {account.currency}
              </Typography>
            </Box>
          </Stack>
          <Typography variant="amount" component="p" sx={{ fontSize: '1.5rem', fontWeight: 700, mb: 1.5 }}>
            {formatCurrencyIn(account.balance, account.currency)}
          </Typography>
          <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
            {archived && <Chip size="small" label={t('archived')} />}
            {account.includeInAvailableBalance && <Chip size="small" variant="outlined" label={t('includedIn.availableBalance')} />}
            {account.includeInNetWorth && <Chip size="small" variant="outlined" label={t('includedIn.netWorth')} />}
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
