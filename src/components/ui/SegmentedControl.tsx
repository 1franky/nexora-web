import type { ReactNode } from 'react'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'

export interface SegmentOption<T extends string> {
  value: T
  label: string
  icon?: ReactNode
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  'aria-label': string
  fullWidth?: boolean
}

/** Control segmentado en píldora sobre pista gris (el estilo vive en el tema de ToggleButtonGroup). */
export default function SegmentedControl<T extends string>({ options, value, onChange, fullWidth = true, ...rest }: SegmentedControlProps<T>) {
  return (
    <ToggleButtonGroup
      exclusive
      fullWidth={fullWidth}
      value={value}
      // Exclusivo sin opción vacía: volver a pulsar la activa no la deselecciona.
      onChange={(_event, next: T | null) => next && onChange(next)}
      aria-label={rest['aria-label']}
    >
      {options.map((option) => (
        <ToggleButton key={option.value} value={option.value} sx={{ gap: 1 }}>
          {option.icon}
          {option.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}
