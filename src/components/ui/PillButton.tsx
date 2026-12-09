import Button, { type ButtonProps } from '@mui/material/Button'

export type PillButtonTone = 'primary' | 'tonal' | 'danger'

type PillButtonProps = Omit<ButtonProps, 'variant' | 'color'> & { tone?: PillButtonTone }

const toneProps: Record<PillButtonTone, Pick<ButtonProps, 'variant' | 'color'>> = {
  primary: { variant: 'contained', color: 'primary' },
  tonal: { variant: 'tonal', color: 'primary' },
  danger: { variant: 'contained', color: 'error' },
}

/** Botón píldora: primario violeta, tonal (violeta claro) o peligro (rojo). La forma viene del tema. */
export default function PillButton({ tone = 'primary', ...rest }: PillButtonProps) {
  return <Button {...toneProps[tone]} {...rest} />
}
