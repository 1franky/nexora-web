import { useTranslation } from 'react-i18next'
import { dueLabel } from '../dashboard/homeMetrics'

/**
 * Texto del chip de vencimiento de una tarjeta: "Vence hoy", "Vence en N días"
 * o "Venció hace N días". Lo comparten la lista y el detalle de tarjetas y el
 * widget de Inicio, así los cuatro lugares dicen lo mismo.
 */
export function useDueText(): (daysLeft: number) => string {
  const { t } = useTranslation('creditCards')
  return (daysLeft) => {
    const { key, count } = dueLabel(daysLeft)
    return t(key, { count })
  }
}
