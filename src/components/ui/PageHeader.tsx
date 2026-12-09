import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

interface PageHeaderProps {
  title: ReactNode
  /** Línea pequeña sobre el título (p. ej. la fecha de hoy). */
  overline?: ReactNode
  /** Antes del título (p. ej. botón de regresar). */
  leading?: ReactNode
  /** Botones circulares a la derecha. */
  actions?: ReactNode
}

/** Cabecera de página: título grande en negrita y acciones circulares. */
export default function PageHeader({ title, overline, leading, actions }: PageHeaderProps) {
  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, mb: 3 }}>
      {leading}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {overline && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {overline}
          </Typography>
        )}
        <Typography variant="h4" component="h1">
          {title}
        </Typography>
      </Box>
      {actions && <Stack direction="row" sx={{ gap: 1 }}>{actions}</Stack>}
    </Stack>
  )
}
