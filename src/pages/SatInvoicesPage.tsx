import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TablePagination from '@mui/material/TablePagination'
import TextField from '@mui/material/TextField'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import SearchIcon from '@mui/icons-material/Search'
import {
  dateInputToEndOfDayIso,
  dateInputToStartOfDayIso,
  downloadSatInvoicePdf,
  downloadSatInvoiceXml,
  isValidDateInputValue,
  listSatInvoices,
  type CfdiInvoice,
  type CfdiInvoiceType,
} from '../api/satApi'
import { getApiErrorMessage } from '../api/apiError'
import InvoiceRow, { type DownloadFormat } from '../components/sat/InvoiceRow'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'

const TYPES: CfdiInvoiceType[] = ['EMITIDAS', 'RECIBIDAS']

function triggerDownload(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}

export default function SatInvoicesPage() {
  const { t } = useTranslation('sat')

  const [tipo, setTipo] = useState<CfdiInvoiceType | ''>('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [texto, setTexto] = useState('')
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(25)
  const [downloadError, setDownloadError] = useState<string | null>(null)
  const [downloading, setDownloading] = useState<{ invoiceId: string; format: DownloadFormat } | null>(null)

  // Buscador con debounce: evita disparar una petición por cada tecla.
  useEffect(() => {
    const handle = setTimeout(() => {
      setTexto(searchInput.trim())
      setPage(0)
    }, 400)
    return () => clearTimeout(handle)
  }, [searchInput])

  const rangeIsValid =
    (from === '' && to === '') ||
    (from !== '' && to !== '' && isValidDateInputValue(from) && isValidDateInputValue(to) && from <= to)

  const desde = from && rangeIsValid ? dateInputToStartOfDayIso(from) : undefined
  const hasta = to && rangeIsValid ? dateInputToEndOfDayIso(to) : undefined

  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: ['sat', 'invoices', tipo, desde, hasta, texto, page, size],
    queryFn: () =>
      listSatInvoices({
        tipo: tipo || undefined,
        desde,
        hasta,
        texto: texto || undefined,
        page,
        size,
      }),
    enabled: rangeIsValid,
    placeholderData: keepPreviousData,
  })

  const downloadMutation = useMutation({
    mutationFn: async ({ invoice, format }: { invoice: CfdiInvoice; format: DownloadFormat }) => {
      setDownloading({ invoiceId: invoice.id, format })
      const blob = format === 'pdf' ? await downloadSatInvoicePdf(invoice.id) : await downloadSatInvoiceXml(invoice.id)
      triggerDownload(blob, `${invoice.uuidFiscal}.${format}`)
    },
    onError: (err) => setDownloadError(getApiErrorMessage(err, t('invoices.downloadError'))),
    onSettled: () => setDownloading(null),
  })

  const invoices = data?.content ?? []
  const downloadingFormatOf = (invoiceId: string) => (downloading?.invoiceId === invoiceId ? downloading.format : null)

  return (
    <Box>
      <PageHeader title={t('invoices.title')} subtitle={t('invoices.subtitle')} />

      <Stack sx={{ flexDirection: 'row', alignItems: 'flex-start', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          select
          size="small"
          label={t('invoices.filters.type')}
          value={tipo}
          onChange={(event) => {
            setTipo(event.target.value as CfdiInvoiceType | '')
            setPage(0)
          }}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">{t('invoices.filters.allTypes')}</MenuItem>
          {TYPES.map((value) => (
            <MenuItem key={value} value={value}>
              {t(`invoices.types.${value}`)}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          type="date"
          size="small"
          label={t('invoices.filters.from')}
          value={from}
          onChange={(event) => {
            setFrom(event.target.value)
            setPage(0)
          }}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: '9999-12-31' } }}
        />
        <TextField
          type="date"
          size="small"
          label={t('invoices.filters.to')}
          value={to}
          onChange={(event) => {
            setTo(event.target.value)
            setPage(0)
          }}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: '9999-12-31' } }}
        />
        <TextField
          size="small"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder={t('invoices.filters.search')}
          sx={{ width: { xs: '100%', sm: 320 } }}
          slotProps={{
            htmlInput: { 'aria-label': t('invoices.filters.search') },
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

      {downloadError && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setDownloadError(null)}>
          {downloadError}
        </Alert>
      )}

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {isError && <Alert severity="error">{t('invoices.loadError')}</Alert>}

      {!isLoading && !isError && invoices.length === 0 && <EmptyState icon={<ReceiptLongIcon />} title={t('invoices.empty')} />}

      {!isLoading && !isError && invoices.length > 0 && (
        <Card>
          <Stack divider={<Divider flexItem />} sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 0.15s' }}>
            {invoices.map((invoice) => (
              <InvoiceRow
                key={invoice.id}
                invoice={invoice}
                downloading={downloadingFormatOf(invoice.id)}
                onDownload={(format) => downloadMutation.mutate({ invoice, format })}
              />
            ))}
          </Stack>
          <TablePagination
            component="div"
            count={data?.totalElements ?? 0}
            page={page}
            onPageChange={(_event, newPage) => setPage(newPage)}
            rowsPerPage={size}
            onRowsPerPageChange={(event) => {
              setSize(Number(event.target.value))
              setPage(0)
            }}
            rowsPerPageOptions={[10, 25, 50]}
            labelRowsPerPage={t('invoices.rowsPerPage')}
          />
        </Card>
      )}

      {!rangeIsValid && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          {t('connection.status.rangeSync.rangeInvalid')}
        </Alert>
      )}
    </Box>
  )
}
