/**
 * Orden y visibilidad de widgets: mezcla la preferencia guardada (de una
 * versión anterior, posiblemente) con el catálogo actual. Puro, con tests.
 */
export interface LayoutEntry<T extends string = string> {
  id: T
  visible: boolean
}

function parseStored<T extends string>(stored: unknown, known: ReadonlySet<string>): LayoutEntry<T>[] {
  if (!Array.isArray(stored)) return []
  const seen = new Set<string>()
  const result: LayoutEntry<T>[] = []
  for (const entry of stored as Partial<LayoutEntry>[]) {
    const id = entry?.id
    if (typeof id !== 'string' || !known.has(id) || seen.has(id)) continue
    seen.add(id)
    result.push({ id: id as T, visible: entry.visible !== false })
  }
  return result
}

/**
 * Lo guardado manda (orden y visibilidad). Un widget que no estaba guardado
 * (nuevo en esta versión) entra justo detrás de su vecino anterior en el
 * orden por defecto, o al inicio si no tiene, con su visibilidad por defecto.
 */
export function mergeWithDefaults<T extends string>(stored: unknown, defaults: readonly LayoutEntry<T>[]): LayoutEntry<T>[] {
  const result = parseStored<T>(stored, new Set(defaults.map((entry) => entry.id)))
  if (result.length === 0) return defaults.map((entry) => ({ ...entry }))
  defaults.forEach((entry, index) => {
    if (result.some((current) => current.id === entry.id)) return
    const previousId = defaults[index - 1]?.id
    const at = result.findIndex((current) => current.id === previousId)
    result.splice(at + 1, 0, { ...entry })
  })
  return result
}
