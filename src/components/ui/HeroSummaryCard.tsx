import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { linearGradient, onGradient, radii } from '../../theme/tokens'

export interface HeroStat {
  label: string
  value: string
}

interface HeroSummaryCardProps {
  label: string
  amount: string
  caption?: ReactNode
  /** Cifras secundarias bajo una línea divisoria (p. ej. proyección del mes). */
  stats?: HeroStat[]
}

const circle = { content: '""', position: 'absolute', borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.08)' } as const

/** Tarjeta resumen con degradado violeta y círculos decorativos translúcidos. */
export default function HeroSummaryCard({ label, amount, caption, stats = [] }: HeroSummaryCardProps) {
  return (
    <Box
      sx={(theme) => ({
        position: 'relative',
        overflow: 'hidden',
        borderRadius: `${radii.card}px`,
        p: 3,
        color: onGradient,
        background: linearGradient(theme.palette.nexora.heroGradient),
        '&::before': { ...circle, width: 260, height: 260, top: -90, right: -70 },
        '&::after': { ...circle, width: 180, height: 180, bottom: -110, right: 60 },
      })}
    >
      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Typography variant="body1" sx={{ fontWeight: 500, opacity: 0.9 }}>
          {label}
        </Typography>
        <Typography variant="heroAmount" sx={{ my: 0.5 }}>
          {amount}
        </Typography>
        {caption && <Typography variant="body2" sx={{ opacity: 0.85 }}>{caption}</Typography>}
        {stats.length > 0 && (
          <Stack direction="row" sx={{ mt: 2.5, pt: 2, gap: 3, borderTop: '1px solid rgba(255,255,255,0.22)', flexWrap: 'wrap' }}>
            {stats.map((stat) => (
              <Box key={stat.label} sx={{ flex: 1, minWidth: 120 }}>
                <Typography variant="body2" sx={{ opacity: 0.85 }}>
                  {stat.label}
                </Typography>
                <Typography variant="amount" sx={{ fontSize: '1.125rem', fontWeight: 700 }}>
                  {stat.value}
                </Typography>
              </Box>
            ))}
          </Stack>
        )}
      </Box>
    </Box>
  )
}
