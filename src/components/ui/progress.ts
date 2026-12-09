/**
 * Porcentaje y nivel de una barra de progreso (uso de crédito, avance).
 * `percent` es el valor real redondeado (puede pasar de 100, para el texto);
 * `fill` es lo que se dibuja (0–100).
 */
export type ProgressLevel = 'healthy' | 'warning' | 'exceeded'

export interface Progress {
  percent: number
  fill: number
  level: ProgressLevel
}

function levelOf(ratio: number, warnAt: number): ProgressLevel {
  if (ratio > 1) return 'exceeded'
  return ratio >= warnAt ? 'warning' : 'healthy'
}

export function progressOf(used: number, total: number, warnAt = 0.8): Progress {
  const safeUsed = Math.max(used, 0)
  // Sin total no hay proporción: cualquier uso ya lo rebasa.
  if (total <= 0) return safeUsed > 0 ? { percent: 100, fill: 100, level: 'exceeded' } : { percent: 0, fill: 0, level: 'healthy' }
  const ratio = safeUsed / total
  const percent = Math.round(ratio * 100)
  return { percent, fill: Math.min(percent, 100), level: levelOf(ratio, warnAt) }
}
