/**
 * Regla única de montos (web y Android): 2 decimales solo si hay centavos
 * distintos de cero; si es entero, sin decimales. Es el patrón de las
 * capturas de referencia ($4,384.30, $202.50, $14,500, $95).
 */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { formatCurrencyIn, formatDateShort, formatDateWithYear, formatDayLong, formatMoney, formatMoneyShort, formatMonthLong, formatMonthShort } from '../src/components/dataviz/format.ts'

describe('formatMoney', () => {
  test('cero sin decimales', () => {
    assert.equal(formatMoney(0), '$0')
  })

  test('entero sin decimales, con separador de miles', () => {
    assert.equal(formatMoney(95), '$95')
    assert.equal(formatMoney(14500), '$14,500')
    assert.equal(formatMoney(1234567), '$1,234,567')
  })

  test('con centavos, siempre 2 decimales', () => {
    assert.equal(formatMoney(4384.3), '$4,384.30')
    assert.equal(formatMoney(202.5), '$202.50')
    assert.equal(formatMoney(0.05), '$0.05')
  })

  test('negativos con la misma regla', () => {
    assert.equal(formatMoney(-22), '-$22')
    assert.equal(formatMoney(-112.5), '-$112.50')
  })

  test('el ruido de punto flotante no inventa ni pierde centavos', () => {
    assert.equal(formatMoney(0.1 + 0.2), '$0.30')
    assert.equal(formatMoney(100.00000000001), '$100')
    assert.equal(formatMoney(1.999), '$2')
  })

  test('redondea la mitad hacia arriba sobre el número escrito, igual que Android', () => {
    // Mismos casos que FormattersTest.kt (BigDecimal.valueOf, HALF_UP).
    assert.equal(formatMoney(1.005), '$1.01')
    assert.equal(formatMoney(1.225), '$1.23')
    assert.equal(formatMoney(2.675), '$2.68')
  })

  test('respeta la moneda pedida', () => {
    assert.match(formatMoney(10, 'USD'), /^USD\s10$/)
    assert.match(formatMoney(10.5, 'USD'), /^USD\s10\.50$/)
  })

  test('un código de moneda inválido no rompe la vista: número y código, con la misma regla de centavos', () => {
    assert.equal(formatMoney(12.3, 'NO-ES-MONEDA'), '12.30 NO-ES-MONEDA')
    assert.equal(formatMoney(7, 'NO-ES-MONEDA'), '7 NO-ES-MONEDA')
    assert.equal(formatMoney(-112.5, 'X'), '-112.50 X')
  })
})

// Formateador previo (2 decimales fijos) que usan las páginas aún no rediseñadas: se fija su comportamiento.
describe('formatCurrencyIn', () => {
  test('siempre 2 decimales en la moneda de la cuenta', () => {
    assert.equal(formatCurrencyIn(1234.5, 'MXN'), '$1,234.50')
    assert.equal(formatCurrencyIn(95, 'MXN'), '$95.00')
    assert.match(formatCurrencyIn(10, 'USD'), /^USD\s10\.00$/)
  })

  test('reusa el formateador ya creado para la misma moneda', () => {
    assert.equal(formatCurrencyIn(1, 'MXN'), formatCurrencyIn(1, 'MXN'))
  })

  test('un código de moneda inválido no rompe la vista: número y código', () => {
    assert.equal(formatCurrencyIn(12.3, 'NO-ES-MONEDA'), '12.30 NO-ES-MONEDA')
    assert.equal(formatCurrencyIn(7, 'NO-ES-MONEDA'), '7.00 NO-ES-MONEDA')
  })
})

describe('formatMoneyShort', () => {
  test('menos de mil: pesos enteros', () => {
    assert.equal(formatMoneyShort(512), '$512')
    assert.equal(formatMoneyShort(202.5), '$203')
    assert.equal(formatMoneyShort(0.4), '$0')
  })

  test('miles con una decimal y sufijo k, sin ".0"', () => {
    assert.equal(formatMoneyShort(1500), '$1.5k')
    assert.equal(formatMoneyShort(1000), '$1k')
    assert.equal(formatMoneyShort(12_040), '$12k')
    assert.equal(formatMoneyShort(999.6), '$1k')
  })

  test('millones con sufijo M', () => {
    assert.equal(formatMoneyShort(1_250_000), '$1.3M')
    assert.equal(formatMoneyShort(999_960), '$1M')
  })

  test('negativos llevan el signo antes del símbolo', () => {
    assert.equal(formatMoneyShort(-1500), '-$1.5k')
  })
})

describe('formatDayLong', () => {
  test('día de la semana con mayúscula, número y mes, sin coma', () => {
    assert.equal(formatDayLong('2026-12-03'), 'Jueves 3 de diciembre')
    assert.equal(formatDayLong('2027-01-31'), 'Domingo 31 de enero')
  })
})

describe('fechas y meses', () => {
  test('día corto sin punto', () => {
    assert.equal(formatDateShort('2026-08-28'), '28 ago')
  })

  test('día con año sin punto', () => {
    assert.equal(formatDateWithYear('2027-03-03'), '3 mar 2027')
  })

  test('mes corto y mes largo desde "yyyy-MM"', () => {
    assert.equal(formatMonthShort('2026-08'), 'ago')
    assert.equal(formatMonthLong('2026-08'), 'agosto de 2026')
  })

  test('el 1 de enero no se corre al año anterior', () => {
    assert.equal(formatDateWithYear('2027-01-01'), '1 ene 2027')
    assert.equal(formatMonthShort('2027-01'), 'ene')
  })
})
