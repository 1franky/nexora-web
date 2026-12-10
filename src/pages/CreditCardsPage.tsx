import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import InputAdornment from '@mui/material/InputAdornment'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import { listCreditCards, type CreditCard } from '../api/creditCardsApi'
import CreateCreditCardDialog from '../components/creditCards/CreateCreditCardDialog'
import CreditCardListItem from '../components/creditCards/CreditCardListItem'
import EditCreditCardDialog from '../components/creditCards/EditCreditCardDialog'
import ToPaySummaryCard from '../components/creditCards/ToPaySummaryCard'
import { cardsSummary } from '../components/creditCards/cardsSummary'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import PillButton from '../components/ui/PillButton'
import { localTodayIso } from '../components/ui/calendar'
import { matchesSearch } from '../components/ui/movements'

export default function CreditCardsPage() {
  const { t } = useTranslation('creditCards')
  const navigate = useNavigate()
  const today = localTodayIso()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCard, setEditingCard] = useState<CreditCard | null>(null)
  const [search, setSearch] = useState('')

  const { data: cards, isLoading, isError } = useQuery({ queryKey: ['creditCards'], queryFn: listCreditCards })

  const summaries = useMemo(() => cardsSummary(cards ?? [], today), [cards, today])
  const filteredCards = useMemo(() => (cards ?? []).filter((card) => matchesSearch([card.name, card.bank, card.last4], search)), [cards, search])
  const hasCards = Boolean(cards && cards.length > 0)

  return (
    <Box>
      <PageHeader
        title={t('title')}
        actions={
          <PillButton startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            {t('newCard')}
          </PillButton>
        }
      />

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {isError && <Alert severity="error">{t('loadError')}</Alert>}

      {cards && cards.length === 0 && <EmptyState title={t('empty')} />}

      {hasCards && (
        <Stack sx={{ gap: 3 }}>
          {summaries.length > 0 && (
            <Grid container spacing={2}>
              {summaries.map((summary) => (
                <Grid key={summary.currency} size={{ xs: 12, md: 6 }}>
                  <ToPaySummaryCard summary={summary} />
                </Grid>
              ))}
            </Grid>
          )}

          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
            <Typography variant="h6" component="h2">
              {t('myCards', { count: cards?.length })}
            </Typography>
            <TextField
              size="small"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('searchLabel')}
              sx={{ width: { xs: '100%', sm: 320 } }}
              slotProps={{
                htmlInput: { 'aria-label': t('searchLabel') },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Stack>

          {filteredCards.length === 0 ? (
            <EmptyState title={t('searchEmpty')} />
          ) : (
            <Grid container spacing={3}>
              {filteredCards.map((card) => (
                <Grid key={card.id} size={{ xs: 12, sm: 6, lg: 4 }}>
                  <CreditCardListItem card={card} today={today} onOpen={() => navigate(`/credit-cards/${card.id}`)} onEdit={() => setEditingCard(card)} />
                </Grid>
              ))}
            </Grid>
          )}
        </Stack>
      )}

      <CreateCreditCardDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
      <EditCreditCardDialog card={editingCard} onClose={() => setEditingCard(null)} />
    </Box>
  )
}
