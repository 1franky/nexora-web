import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { getCreditCard } from '../api/creditCardsApi'
import { listCategories } from '../api/categoriesApi'
import { listTransactions, type Transaction } from '../api/transactionsApi'
import { listAccounts } from '../api/accountsApi'
import { listInstallmentPlansForCard } from '../api/installmentsApi'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { formatMoney } from '../components/dataviz/format'
import CardCreditCard from '../components/creditCards/CardCreditCard'
import CardPaymentCard from '../components/creditCards/CardPaymentCard'
import DayMovementsCard from '../components/transactions/DayMovementsCard'
import { canEditCardPurchase } from '../components/transactions/transactionActions'
import { useMovementLookups } from '../components/transactions/useMovementLookups'
import CircleIconButton from '../components/ui/CircleIconButton'
import CreditCardVisual from '../components/ui/CreditCardVisual'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import { localTodayIso } from '../components/ui/calendar'
import { groupByDay } from '../components/ui/movements'
import CreditCardPurchaseDialog from '../components/creditCards/CreditCardPurchaseDialog'
import CreditCardPaymentDialog from '../components/creditCards/CreditCardPaymentDialog'
import CreateInstallmentPlanDialog from '../components/creditCards/CreateInstallmentPlanDialog'
import EditCreditCardPurchaseDialog from '../components/creditCards/EditCreditCardPurchaseDialog'
import InstallmentPlansSection from '../components/creditCards/InstallmentPlansSection'
import ScheduledChargesSection from '../components/scheduledCharges/ScheduledChargesSection'

export default function CreditCardDetailPage() {
  const { t } = useTranslation('creditCards')
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const today = localTodayIso()
  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [installmentPlanOpen, setInstallmentPlanOpen] = useState(false)
  const [editingPurchase, setEditingPurchase] = useState<Transaction | null>(null)

  const { data: card, isLoading, isError } = useQuery({
    queryKey: ['creditCard', id],
    queryFn: () => getCreditCard(id!),
    enabled: Boolean(id),
  })

  const { data: transactions, isLoading: transactionsLoading, isError: transactionsError } = useQuery({
    queryKey: ['transactions', card?.accountId],
    queryFn: () => listTransactions(card!.accountId),
    enabled: Boolean(card),
  })

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: listCategories, enabled: Boolean(card) })
  const { data: accounts } = useQuery({ queryKey: ['accounts'], queryFn: listAccounts, enabled: Boolean(card) })
  // Misma queryKey que InstallmentPlansSection: comparten la caché, no duplica la petición.
  const { data: installmentPlans } = useQuery({
    queryKey: ['installmentPlans', id],
    queryFn: () => listInstallmentPlansForCard(id!),
    enabled: Boolean(card),
  })

  const lookups = useMovementLookups(categories, accounts)
  // Las compras de un plan MSI/MCI se editan desde su propio plan (montos/cuotas), no desde aquí.
  const planTransactionIds = useMemo(
    () => new Set((installmentPlans ?? []).map((plan) => plan.transactionId)),
    [installmentPlans],
  )

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (isError || !card) {
    return <Alert severity="error">{t('detail.notFound')}</Alert>
  }

  const money = (value: number) => formatMoney(value, card.currency)
  const dayGroups = groupByDay(transactions ?? [])

  return (
    <Box>
      <PageHeader
        leading={
          <CircleIconButton aria-label={t('detail.back')} onClick={() => navigate('/credit-cards')}>
            <ArrowBackIcon />
          </CircleIconButton>
        }
        title={card.name}
        overline={`${card.bank} · •••• ${card.last4}`}
      />

      <Grid container spacing={2} sx={{ mb: 4, alignItems: 'flex-start' }}>
        <Grid size={{ xs: 12, md: 5 }}>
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
            showChip
          />
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <Stack sx={{ gap: 2 }}>
            <CardPaymentCard
              card={card}
              today={today}
              onPay={() => setPaymentOpen(true)}
              onPurchase={() => setPurchaseOpen(true)}
              onInstallmentPlan={() => setInstallmentPlanOpen(true)}
            />
            <CardCreditCard card={card} />
          </Stack>
        </Grid>
      </Grid>

      <Typography variant="h6" component="h2" gutterBottom>
        {t('installments.heading')}
      </Typography>
      <Box sx={{ mb: 4 }}>
        <InstallmentPlansSection cardId={card.id} currency={card.currency} />
      </Box>

      <Box sx={{ mb: 4 }}>
        <ScheduledChargesSection accountId={card.accountId} canCreate={card.status === 'ACTIVE'} />
      </Box>

      <Typography variant="h6" component="h2" gutterBottom>
        {t('detail.movements')}
      </Typography>

      {transactionsLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {transactionsError && <Alert severity="error">{t('detail.loadError')}</Alert>}

      {transactions && transactions.length === 0 && <EmptyState title={t('detail.empty')} />}

      {/* Compras sueltas: tocar la fila abre su edición (las de un plan se editan desde el plan). */}
      <Stack sx={{ gap: 2, maxWidth: 880 }}>
        {dayGroups.map((group) => (
          <DayMovementsCard
            key={group.date}
            date={group.date}
            today={today}
            transactions={group.items}
            lookups={lookups}
            canAct={(transaction) => canEditCardPurchase(transaction, planTransactionIds)}
            onAct={(transaction) => setEditingPurchase(transaction)}
          />
        ))}
      </Stack>

      <CreditCardPurchaseDialog
        open={purchaseOpen}
        cardId={card.id}
        cardAccountId={card.accountId}
        onClose={() => setPurchaseOpen(false)}
      />
      <CreditCardPaymentDialog
        open={paymentOpen}
        cardId={card.id}
        cardAccountId={card.accountId}
        onClose={() => setPaymentOpen(false)}
      />
      <CreateInstallmentPlanDialog
        open={installmentPlanOpen}
        cardId={card.id}
        cardAccountId={card.accountId}
        onClose={() => setInstallmentPlanOpen(false)}
      />
      <EditCreditCardPurchaseDialog
        purchase={editingPurchase}
        cardId={card.id}
        cardAccountId={card.accountId}
        onClose={() => setEditingPurchase(null)}
      />
    </Box>
  )
}
