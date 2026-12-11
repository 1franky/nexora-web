import Box from '@mui/material/Box'
import { barHeights } from './savingsPlan'

interface MiniBarsProps {
  amounts: readonly number[]
  'aria-label': string
  height?: number
}

/**
 * Minigráfica de los montos de un plan: una barra por aportación (o por
 * grupo, si son muchas), en el orden de los periodos. Es decorativa: el
 * rango exacto va en texto junto a ella, así que basta con una etiqueta.
 */
export default function MiniBars({ amounts, height = 48, ...rest }: MiniBarsProps) {
  const heights = barHeights(amounts)
  return (
    <Box role="img" aria-label={rest['aria-label']} sx={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height }}>
      {heights.map((barHeight, index) => (
        <Box
          key={index}
          sx={{ flex: 1, minWidth: 2, height: `${barHeight}%`, borderRadius: '3px 3px 1px 1px', bgcolor: 'primary.main', opacity: 0.85 }}
        />
      ))}
    </Box>
  )
}
