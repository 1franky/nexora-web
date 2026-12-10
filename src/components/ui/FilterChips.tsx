import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'

export interface FilterOption<T extends string> {
  value: T
  label: string
}

interface FilterChipsProps<T extends string> {
  options: readonly FilterOption<T>[]
  value: T
  onChange: (value: T) => void
  'aria-label'?: string
}

/** Fila de filtros en píldora; el activo va en violeta relleno. Se desplaza horizontalmente si no cabe. */
export default function FilterChips<T extends string>({ options, value, onChange, ...rest }: FilterChipsProps<T>) {
  return (
    <Stack direction="row" role="group" aria-label={rest['aria-label']} sx={{ gap: 1, overflowX: 'auto', pb: 0.5 }}>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Chip
            key={option.value}
            label={option.label}
            clickable
            aria-pressed={selected}
            color={selected ? 'primary' : 'default'}
            variant={selected ? 'filled' : 'outlined'}
            onClick={() => onChange(option.value)}
            sx={selected ? undefined : { bgcolor: 'background.paper' }}
          />
        )
      })}
    </Stack>
  )
}
