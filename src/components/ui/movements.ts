/**
 * Lógica de las listas de movimientos: agrupación por día y subtítulo
 * `fecha · hora · método` de cada fila. Puro, probado con node --test.
 */
import { formatDateShort } from '../dataviz/format.ts'

export interface DayGroup<T> {
  /** "YYYY-MM-DD" */
  date: string
  items: T[]
}

/** Del día más reciente al más antiguo; dentro del día se respeta el orden recibido. */
export function groupByDay<T extends { date: string }>(items: readonly T[]): DayGroup<T>[] {
  const byDay = new Map<string, T[]>()
  for (const item of items) {
    const day = item.date.slice(0, 10)
    const dayItems = byDay.get(day)
    if (dayItems) dayItems.push(item)
    else byDay.set(day, [item])
  }
  return [...byDay.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, dayItems]) => ({ date, items: dayItems }))
}

/** "08:40" | "20:05:00" -> "8:40 a.m." | "8:05 p.m." */
function formatTime12(time: string): string {
  const [hours, minutes] = time.split(':')
  const hour = Number(hours)
  const suffix = hour < 12 ? 'a.m.' : 'p.m.'
  return `${hour % 12 || 12}:${minutes} ${suffix}`
}

export interface MovementSubtitleParts {
  /** ISO "YYYY-MM-DD" */
  date?: string | null
  /** "HH:mm" o "HH:mm:ss", 24 h */
  time?: string | null
  method?: string | null
}

export function movementSubtitle({ date, time, method }: MovementSubtitleParts): string {
  return [date && formatDateShort(date), time && formatTime12(time), method].filter(Boolean).join(' · ')
}

/** Minúsculas y sin acentos: "Súper" y "super" son lo mismo al buscar. */
const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Búsqueda de la lista: cada palabra del texto debe aparecer en alguno de los campos. */
export function matchesSearch(fields: readonly (string | null | undefined)[], query: string): boolean {
  const haystack = normalize(fields.filter(Boolean).join(' '))
  return normalize(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word))
}
