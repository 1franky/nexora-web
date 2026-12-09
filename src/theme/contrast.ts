/**
 * Contraste WCAG 2.x entre dos colores "#RRGGBB". Lo usan los tests para
 * vigilar que los tokens sigan siendo legibles. Sin imports de runtime.
 */

/** Luminancia relativa de un canal sRGB 0–255. */
function channelLuminance(value: number): number {
  const c = value / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => channelLuminance(parseInt(hex.slice(start, start + 2), 16)))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x)
  return (lighter + 0.05) / (darker + 0.05)
}
