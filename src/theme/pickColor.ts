/**
 * Elección determinista de una opción de paleta (color de categoría,
 * degradado de tarjeta) por id. Ni categorías ni tarjetas guardan color hoy
 * en el API: sale de un hash estable del id, así la misma categoría se ve
 * igual en cada carga y en cada pantalla. Si algún día se guarda un color
 * (`storedKey`) y existe en la paleta, ese manda.
 *
 * Sin imports de runtime: los tests lo corren directo con `node --test`.
 */

/**
 * FNV-1a de 32 bits sobre unidades UTF-16: barato, sin dependencias y fácil de
 * replicar igual en Android (Kotlin), para que una categoría tenga el mismo
 * color en ambas apps.
 */
export function stableHash(text: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

function requireOptions(options: readonly unknown[], caller: string): void {
  if (options.length === 0) throw new Error(`${caller}: la paleta está vacía`)
}

export function pickByKey<T extends { key: string }>(options: readonly T[], id: string, storedKey?: string | null): T {
  requireOptions(options, 'pickByKey')
  const storedIndex = options.findIndex((option) => option.key === storedKey)
  return options[storedIndex >= 0 ? storedIndex : stableHash(id) % options.length]
}

/**
 * Por posición, para gráficas donde cada parte debe distinguirse (dona,
 * barra apilada): sin repetir mientras alcance la paleta. El hash por id
 * puede dar el mismo color a dos categorías vecinas.
 */
export function pickByOrder<T>(options: readonly T[], index: number): T {
  requireOptions(options, 'pickByOrder')
  return options[index % options.length]
}
