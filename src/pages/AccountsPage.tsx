import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import { listAccounts, type Account } from '../api/accountsApi'
import AccountCard from '../components/accounts/AccountCard'
import CreateAccountDialog from '../components/accounts/CreateAccountDialog'
import EditAccountDialog from '../components/accounts/EditAccountDialog'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import PillButton from '../components/ui/PillButton'

export default function AccountsPage() {
  const { t } = useTranslation('accounts')
  const navigate = useNavigate()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState<Account | null>(null)
  const [search, setSearch] = useState('')

  const { data: accounts, isLoading, isError } = useQuery({ queryKey: ['accounts'], queryFn: listAccounts })

  const filteredAccounts = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return accounts
    return accounts?.filter((account) => account.name.toLowerCase().includes(query))
  }, [accounts, search])

  return (
    <Box>
      <PageHeader
        title={t('title')}
        actions={
          <PillButton startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            {t('newAccount')}
          </PillButton>
        }
      />

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {isError && <Alert severity="error">{t('loadError')}</Alert>}

      {accounts && accounts.length === 0 && <EmptyState icon={<AccountBalanceIcon />} title={t('empty')} />}

      {accounts && accounts.length > 0 && (
        <TextField
          size="small"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('searchLabel')}
          sx={{ mb: 2, width: { xs: '100%', sm: 320 } }}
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
      )}

      {accounts && accounts.length > 0 && filteredAccounts && filteredAccounts.length === 0 && <EmptyState title={t('searchEmpty')} />}

      {filteredAccounts && filteredAccounts.length > 0 && (
        <Grid container spacing={2}>
          {filteredAccounts.map((account) => (
            <Grid key={account.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <AccountCard
                account={account}
                onOpen={() => navigate(`/transactions?accountId=${account.id}`)}
                onEdit={() => setEditingAccount(account)}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <CreateAccountDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
      <EditAccountDialog account={editingAccount} onClose={() => setEditingAccount(null)} />
    </Box>
  )
}
