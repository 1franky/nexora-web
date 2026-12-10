import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import { useTheme } from '@mui/material/styles'
import { categoryPalette, radii } from '../../theme/tokens'
import { pickByKey } from '../../theme/pickColor'

interface CategoryIconTileProps {
  icon: ReactNode
  /** Id de la categoría (o de lo que se represente): decide el color de forma estable. */
  id: string
  /** Clave de color guardada, si algún día el API la ofrece (hoy no existe). */
  colorKey?: string | null
  size?: number
}

/** Cuadro de ícono con fondo tenue del color de la categoría. */
export default function CategoryIconTile({ icon, id, colorKey, size = 44 }: CategoryIconTileProps) {
  const theme = useTheme()
  const color = pickByKey(categoryPalette[theme.palette.mode], id, colorKey)

  return (
    <Box
      aria-hidden
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        borderRadius: `${radii.iconTile}px`,
        bgcolor: color.tint,
        color: color.main,
        '& svg': { fontSize: size * 0.5 },
      }}
    >
      {icon}
    </Box>
  )
}
