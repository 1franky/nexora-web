/**
 * Contraste WCAG 2.x de los tokens del rediseño (plan §3: texto sobre
 * degradados ≥ 4.5:1). Calcula desde los tokens reales: si alguien cambia un
 * color y rompe la legibilidad, este test lo dice.
 */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { contrastRatio } from '../src/theme/contrast.ts'
import { cardGradients, onGradient, tokens, type ColorMode } from '../src/theme/tokens.ts'

const WHITE = '#FFFFFF'
const modes: ColorMode[] = ['light', 'dark']

const atLeast = (fg: string, bg: string, min: number, what: string) => {
  const ratio = contrastRatio(fg, bg)
  assert.ok(ratio >= min, `${what}: ${fg} sobre ${bg} = ${ratio.toFixed(2)} < ${min}`)
}

describe('contrastRatio', () => {
  test('negro sobre blanco es 21:1 y es simétrico', () => {
    assert.equal(contrastRatio('#000000', WHITE), 21)
    assert.equal(contrastRatio(WHITE, '#000000'), 21)
  })

  test('un color contra sí mismo es 1:1', () => {
    assert.equal(contrastRatio('#6C4BF4', '#6C4BF4'), 1)
  })

  test('coincide con valores de referencia de WCAG', () => {
    // #777777 sobre blanco ≈ 4.48 (el gris "casi AA" clásico); #767676 ≈ 4.54.
    assert.equal(contrastRatio('#777777', WHITE).toFixed(2), '4.48')
    assert.equal(contrastRatio('#767676', WHITE).toFixed(2), '4.54')
    // Rama lineal de sRGB (canal ≤ 0.04045): #010101 apenas se separa del negro.
    assert.equal(contrastRatio('#010101', '#000000').toFixed(4), '1.0061')
  })

  test('acepta minúsculas', () => {
    assert.equal(contrastRatio('#ffffff', '#000000'), 21)
  })
})

describe('tokens del rediseño', () => {
  for (const mode of modes) {
    const t = tokens[mode]

    test(`${mode}: el texto sobre degradado se lee en ambos extremos del hero`, () => {
      for (const stop of t.heroGradient) atLeast(onGradient, stop, 4.5, `hero ${mode}`)
    })

    test(`${mode}: onPrimary legible sobre primary (botones, FAB, chip activo)`, () => {
      atLeast(t.onPrimary, t.primary, 4.5, `onPrimary ${mode}`)
    })

    test(`${mode}: primary legible como texto sobre surface y background`, () => {
      atLeast(t.primary, t.surface, 4.5, `primary/surface ${mode}`)
      atLeast(t.primary, t.background, 4.5, `primary/background ${mode}`)
    })

    test(`${mode}: el borde de campos se distingue de la superficie (≥ 3:1)`, () => {
      atLeast(t.fieldOutline, t.surface, 3, `fieldOutline ${mode}`)
    })
  }

  test('el texto sobre degradado se lee en ambos extremos de todas las tarjetas', () => {
    for (const gradient of cardGradients) {
      for (const stop of gradient.colors) atLeast(onGradient, stop, 4.5, `tarjeta ${gradient.key}`)
    }
  })
})
