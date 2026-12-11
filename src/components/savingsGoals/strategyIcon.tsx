import CasinoIcon from '@mui/icons-material/Casino'
import EqualizerIcon from '@mui/icons-material/Equalizer'
import GridOnIcon from '@mui/icons-material/GridOn'
import ShuffleIcon from '@mui/icons-material/Shuffle'
import TrendingDownIcon from '@mui/icons-material/TrendingDown'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import type { SavingsStrategy } from '../../api/savingsGoalsApi'

/** Ícono de cada plan de aportación (tarjetas del asistente, lista y detalle). */
export function strategyIcon(strategy: SavingsStrategy) {
  switch (strategy) {
    case 'FIXED':
      return <EqualizerIcon />
    case 'LADDER_UP':
      return <TrendingUpIcon />
    case 'LADDER_DOWN':
      return <TrendingDownIcon />
    case 'LADDER_SHUFFLED':
      return <ShuffleIcon />
    case 'BOARD':
      return <GridOnIcon />
    case 'ROULETTE':
      return <CasinoIcon />
  }
}
