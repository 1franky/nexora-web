import type { ReactNode } from 'react'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { SxProps, Theme } from '@mui/material/styles'

interface AppCardProps {
  title?: ReactNode
  /** A la derecha del título (un total, un botón "Ver todo"…). */
  action?: ReactNode
  children?: ReactNode
  /** Si se pasa, toda la tarjeta es clickeable. */
  onClick?: () => void
  sx?: SxProps<Theme>
}

/** Tarjeta base del rediseño: blanca, radio 20, sombra suave (forma y sombra vienen del tema). */
export default function AppCard({ title, action, children, onClick, sx }: AppCardProps) {
  const content = (
    <CardContent>
      {(title || action) && (
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 2, mb: children ? 1.5 : 0 }}>
          {title && (
            <Typography variant="subtitle1" component="h3">
              {title}
            </Typography>
          )}
          {action}
        </Stack>
      )}
      {children}
    </CardContent>
  )

  return <Card sx={sx}>{onClick ? <CardActionArea onClick={onClick}>{content}</CardActionArea> : content}</Card>
}
