import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import DownloadIcon from '@mui/icons-material/Download'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import type { CfdiInvoice } from '../../api/satApi'
import CategoryIconTile from '../ui/CategoryIconTile'
import CircleIconButton from '../ui/CircleIconButton'
import { formatCurrencyIn } from '../dataviz/format'

export type DownloadFormat = 'pdf' | 'xml'

interface InvoiceRowProps {
  invoice: CfdiInvoice
  /** Formato que se está descargando de esta factura, si alguno. */
  downloading: DownloadFormat | null
  onDownload: (format: DownloadFormat) => void
}

/** Una factura: emisor y total, receptor, tipo, estado SAT, fecha y descargas PDF/XML. */
export default function InvoiceRow({ invoice, downloading, onDownload }: InvoiceRowProps) {
  const { t } = useTranslation('sat')
  // Color estable por contraparte: el receptor en las emitidas, el emisor en las recibidas.
  const counterpartRfc = invoice.tipo === 'EMITIDAS' ? invoice.rfcReceptor : invoice.rfcEmisor

  const downloadButton = (format: DownloadFormat, label: string, icon: ReactNode) => (
    <Tooltip title={label}>
      <span>
        <CircleIconButton tone="muted" size={36} aria-label={label} disabled={downloading === format} onClick={() => onDownload(format)}>
          {downloading === format ? <CircularProgress size={16} /> : icon}
        </CircleIconButton>
      </span>
    </Tooltip>
  )

  return (
    <Stack direction="row" sx={{ alignItems: 'flex-start', gap: 1.5, px: { xs: 2, sm: 2.5 }, py: 2 }}>
      <CategoryIconTile icon={<ReceiptLongIcon />} id={counterpartRfc} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 1.5 }}>
          <Typography variant="subtitle1" component="h3" sx={{ overflowWrap: 'anywhere' }}>
            {invoice.nombreEmisor ?? '—'}
          </Typography>
          <Typography variant="amount" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
            {formatCurrencyIn(invoice.total, invoice.moneda)}
          </Typography>
        </Stack>
        <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
          {t('invoices.columns.emisor')}: {invoice.rfcEmisor} · {t('invoices.columns.receptor')}: {invoice.nombreReceptor ?? '—'} ({invoice.rfcReceptor})
        </Typography>
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, mt: 1, flexWrap: 'wrap' }}>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Chip size="small" variant="outlined" label={t(`invoices.types.${invoice.tipo}`)} />
            <Chip size="small" color={invoice.estadoSat === 'VIGENTE' ? 'success' : 'default'} label={t(`invoices.estadoSat.${invoice.estadoSat}`)} />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {new Date(invoice.fechaEmision).toLocaleDateString('es-MX')}
            </Typography>
          </Stack>
          <Stack direction="row" sx={{ gap: 1 }}>
            {downloadButton('pdf', t('invoices.downloadPdf'), <PictureAsPdfIcon fontSize="small" />)}
            {downloadButton('xml', t('invoices.downloadXml'), <DownloadIcon fontSize="small" />)}
          </Stack>
        </Stack>
      </Box>
    </Stack>
  )
}
