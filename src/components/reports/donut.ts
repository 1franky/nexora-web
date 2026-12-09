/** Geometría de la dona de Métricas. Puro (node --test). */
export interface DonutArc {
  /** Largo dibujado del segmento sobre la circunferencia. */
  dash: number
  /** Dónde empieza, medido desde el inicio del círculo. */
  offset: number
}

/** Largo mínimo para que un segmento diminuto siga viéndose. */
const MIN_DASH = 0.5

/** Un arco por monto, proporcional al total; con más de un segmento se deja `gap` entre ellos. */
export function donutArcs(amounts: readonly number[], circumference: number, gap: number): DonutArc[] {
  const total = amounts.reduce((sum, amount) => sum + amount, 0)
  const separation = amounts.length > 1 ? gap : 0
  const lengths = amounts.map((amount) => (amount / total) * circumference)
  return lengths.map((length, index) => ({
    dash: Math.max(length - separation, MIN_DASH),
    offset: lengths.slice(0, index).reduce((sum, previous) => sum + previous, 0),
  }))
}
