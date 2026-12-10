import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import Grid from '@mui/material/Grid'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import ArchiveIcon from '@mui/icons-material/Archive'
import EditIcon from '@mui/icons-material/Edit'
import UnarchiveIcon from '@mui/icons-material/Unarchive'
import {
  activateCategory,
  archiveCategory,
  listCategories,
  type Category,
  type CategoryType,
} from '../api/categoriesApi'
import { getApiErrorMessage } from '../api/apiError'
import QuickCreateCategoryDialog from '../components/transactions/QuickCreateCategoryDialog'
import RenameCategoryDialog from '../components/categories/RenameCategoryDialog'
import AppCard from '../components/ui/AppCard'
import CategoryIconTile from '../components/ui/CategoryIconTile'
import CircleIconButton from '../components/ui/CircleIconButton'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import PillButton from '../components/ui/PillButton'
import { movementIcon } from '../components/ui/movementIcon'

export default function CategoriesPage() {
  const { t } = useTranslation('categories')
  const queryClient = useQueryClient()

  const { data: categories, isLoading, isError } = useQuery({ queryKey: ['categories'], queryFn: listCategories })

  const [createType, setCreateType] = useState<CategoryType>('EXPENSE')
  const [createOpen, setCreateOpen] = useState(false)
  const [renameTarget, setRenameTarget] = useState<Category | null>(null)
  const [mutationError, setMutationError] = useState<string | null>(null)

  const archiveMutation = useMutation({
    mutationFn: archiveCategory,
    onSuccess: () => {
      setMutationError(null)
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
    onError: (err) => setMutationError(getApiErrorMessage(err, t('common:errors.generic'))),
  })

  const activateMutation = useMutation({
    mutationFn: activateCategory,
    onSuccess: () => {
      setMutationError(null)
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
    onError: (err) => setMutationError(getApiErrorMessage(err, t('common:errors.generic'))),
  })

  const openCreate = (type: CategoryType) => {
    setCreateType(type)
    setCreateOpen(true)
  }

  const pendingId = archiveMutation.isPending
    ? archiveMutation.variables
    : activateMutation.isPending
      ? activateMutation.variables
      : null

  return (
    <Box>
      <PageHeader title={t('title')} />

      {mutationError && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setMutationError(null)}>
          {mutationError}
        </Alert>
      )}

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {isError && <Alert severity="error">{t('loadError')}</Alert>}

      {categories && (
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <CategorySection
              heading={t('expenses')}
              categories={categories.filter((c) => c.type === 'EXPENSE')}
              emptyMessage={t('emptyExpenses')}
              pendingId={pendingId}
              onCreate={() => openCreate('EXPENSE')}
              onRename={setRenameTarget}
              onArchive={(category) => archiveMutation.mutate(category.id)}
              onActivate={(category) => activateMutation.mutate(category.id)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <CategorySection
              heading={t('income')}
              categories={categories.filter((c) => c.type === 'INCOME')}
              emptyMessage={t('emptyIncome')}
              pendingId={pendingId}
              onCreate={() => openCreate('INCOME')}
              onRename={setRenameTarget}
              onArchive={(category) => archiveMutation.mutate(category.id)}
              onActivate={(category) => activateMutation.mutate(category.id)}
            />
          </Grid>
        </Grid>
      )}

      <QuickCreateCategoryDialog
        open={createOpen}
        type={createType}
        onClose={() => setCreateOpen(false)}
        onCreated={() => setCreateOpen(false)}
      />
      <RenameCategoryDialog category={renameTarget} onClose={() => setRenameTarget(null)} />
    </Box>
  )
}

function CategorySection({
  heading,
  categories,
  emptyMessage,
  pendingId,
  onCreate,
  onRename,
  onArchive,
  onActivate,
}: {
  heading: string
  categories: Category[]
  emptyMessage: string
  pendingId: string | null
  onCreate: () => void
  onRename: (category: Category) => void
  onArchive: (category: Category) => void
  onActivate: (category: Category) => void
}) {
  const { t } = useTranslation('categories')

  return (
    <AppCard
      sx={{ height: '100%' }}
      title={heading}
      action={
        <PillButton tone="tonal" size="small" startIcon={<AddIcon />} onClick={onCreate}>
          {t('newCategory')}
        </PillButton>
      }
    >
      {categories.length === 0 ? (
        <EmptyState title={emptyMessage} />
      ) : (
        <Stack divider={<Divider flexItem />}>
          {categories.map((category) => {
            const isArchived = category.status === 'ARCHIVED'
            const isPending = pendingId === category.id
            return (
              <Stack key={category.id} direction="row" sx={{ alignItems: 'center', gap: 1.5, py: 1.25, opacity: isArchived ? 0.6 : 1 }}>
                <CategoryIconTile icon={movementIcon(category.type)} id={category.id} size={40} />
                <Stack direction="row" sx={{ flex: 1, minWidth: 0, alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Typography variant="body1" sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>
                    {category.name}
                  </Typography>
                  {isArchived && <Chip size="small" label={t('archived')} />}
                </Stack>
                <Stack direction="row" sx={{ gap: 1 }}>
                  <Tooltip title={t('rename')}>
                    <span>
                      <CircleIconButton tone="muted" size={36} onClick={() => onRename(category)} disabled={isPending} aria-label={t('rename')}>
                        <EditIcon fontSize="small" />
                      </CircleIconButton>
                    </span>
                  </Tooltip>
                  {isArchived ? (
                    <Tooltip title={t('activate')}>
                      <span>
                        <CircleIconButton tone="muted" size={36} onClick={() => onActivate(category)} disabled={isPending} aria-label={t('activate')}>
                          <UnarchiveIcon fontSize="small" />
                        </CircleIconButton>
                      </span>
                    </Tooltip>
                  ) : (
                    <Tooltip title={t('archive')}>
                      <span>
                        <CircleIconButton tone="muted" size={36} onClick={() => onArchive(category)} disabled={isPending} aria-label={t('archive')}>
                          <ArchiveIcon fontSize="small" />
                        </CircleIconButton>
                      </span>
                    </Tooltip>
                  )}
                </Stack>
              </Stack>
            )
          })}
        </Stack>
      )}
    </AppCard>
  )
}
