import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchOffIcon from '@mui/icons-material/SearchOff'
import Button from '@mui/material/Button'
import { linearGradient, onGradient, radii } from '../theme/tokens'

export default function NotFoundPage() {
  return (
    <Box
      component="main"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        minHeight: '100vh',
        bgcolor: 'background.default',
        px: 2,
        gap: 1.5,
      }}
    >
      <Box
        aria-hidden
        sx={(theme) => ({
          width: 72,
          height: 72,
          mb: 1,
          display: 'grid',
          placeItems: 'center',
          borderRadius: `${radii.card}px`,
          color: onGradient,
          background: linearGradient(theme.palette.nexora.heroGradient),
          '& svg': { fontSize: 36 },
        })}
      >
        <SearchOffIcon />
      </Box>
      <Typography variant="heroAmount" component="h1">
        404
      </Typography>
      <Typography variant="body1" sx={{ color: 'text.secondary' }}>
        Esta página no existe.
      </Typography>
      <Button component={RouterLink} to="/" variant="contained" size="large" sx={{ mt: 1.5 }}>
        Volver al inicio
      </Button>
    </Box>
  )
}
