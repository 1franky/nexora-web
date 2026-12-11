/** Lógica de vista de metas de ahorro (W15): plazos, propuesta de fin de año, estados, barras y cuentas. */
import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import {
  addMonths,
  annualTerm,
  barHeights,
  clampLadderStep,
  contributionDelta,
  goalAccounts,
  hasActiveGoal,
  isYearEndProposal,
  payablePeriods,
  periodDisplayStatus,
  proposedStartDate,
  proposedYear,
  semesterTerm,
  sourceAccounts,
  STRATEGIES,
  suggestedGoalName,
  usesLadder,
  yearOptions,
} from '../src/components/savingsGoals/savingsPlan.ts'

describe('plazos', () => {
  test('anual de un año futuro: del 1 de enero al 31 de diciembre', () => {
    assert.deepEqual(annualTerm(2027, '2026-12-11'), { startDate: '2027-01-01', endDate: '2027-12-31' })
  })

  test('anual del año en curso empieza hoy para no nacer con periodos atrasados', () => {
    assert.deepEqual(annualTerm(2026, '2026-03-10'), { startDate: '2026-03-10', endDate: '2026-12-31' })
  })

  test('anual del año en curso el 1 de enero empieza ese mismo día', () => {
    assert.deepEqual(annualTerm(2026, '2026-01-01'), { startDate: '2026-01-01', endDate: '2026-12-31' })
  })

  test('semestral: seis meses desde el inicio, fin inclusive', () => {
    assert.deepEqual(semesterTerm('2027-01-01'), { startDate: '2027-01-01', endDate: '2027-06-30' })
    assert.deepEqual(semesterTerm('2027-07-15'), { startDate: '2027-07-15', endDate: '2028-01-14' })
  })

  test('semestral desde un 31: el mes de llegada sin ese día cae en su último día', () => {
    assert.deepEqual(semesterTerm('2026-08-31'), { startDate: '2026-08-31', endDate: '2027-02-27' })
  })

  test('addMonths cruza años y respeta bisiestos', () => {
    assert.equal(addMonths('2027-11-30', 3), '2028-02-29')
    assert.equal(addMonths('2027-12-15', 1), '2028-01-15')
    assert.equal(addMonths('2027-03-31', -1), '2027-02-28')
  })
})

describe('propuesta de fin de año', () => {
  test('noviembre y diciembre proponen el año siguiente desde el 1 de enero', () => {
    assert.equal(isYearEndProposal('2026-11-01'), true)
    assert.equal(isYearEndProposal('2026-12-31'), true)
    assert.equal(proposedYear('2026-12-11'), 2027)
    assert.equal(proposedStartDate('2026-12-11'), '2027-01-01')
  })

  test('el resto del año propone el año en curso desde hoy', () => {
    assert.equal(isYearEndProposal('2026-10-31'), false)
    assert.equal(proposedYear('2026-10-31'), 2026)
    assert.equal(proposedStartDate('2026-10-31'), '2026-10-31')
  })

  test('años del plazo anual: el actual y los dos siguientes', () => {
    assert.deepEqual(yearOptions('2026-12-11'), [2026, 2027, 2028])
  })
})

describe('estados de periodo', () => {
  test('pendiente con fecha pasada es atrasado', () => {
    assert.equal(periodDisplayStatus({ status: 'PENDING', overdue: true }), 'OVERDUE')
    assert.equal(periodDisplayStatus({ status: 'PENDING', overdue: false }), 'PENDING')
  })

  test('pagado y cubierto se muestran tal cual', () => {
    assert.equal(periodDisplayStatus({ status: 'PAID', overdue: false }), 'PAID')
    assert.equal(periodDisplayStatus({ status: 'COVERED', overdue: false }), 'COVERED')
  })

  test('se pueden aportar los pendientes, del más antiguo al más reciente', () => {
    const periods = [
      { number: 3, status: 'PENDING' },
      { number: 1, status: 'PAID' },
      { number: 2, status: 'PENDING' },
      { number: 4, status: 'COVERED' },
    ]
    assert.deepEqual(
      payablePeriods(periods).map((p) => p.number),
      [2, 3],
    )
  })
})

describe('planes', () => {
  test('seis estrategias en el orden del backend; solo el fijo no usa escalera', () => {
    assert.equal(STRATEGIES.length, 6)
    assert.deepEqual(STRATEGIES.filter((s) => !usesLadder(s)), ['FIXED'])
  })

  test('barras proporcionales al monto más alto', () => {
    assert.deepEqual(barHeights([25, 50, 100]), [25, 50, 100])
  })

  test('un monto muy chico conserva una barra mínima visible', () => {
    assert.deepEqual(barHeights([1, 1000]), [6, 100])
  })

  test('montos iguales (plan fijo) dan barras llenas', () => {
    assert.deepEqual(barHeights([1000, 1000, 1000]), [100, 100, 100])
  })

  test('muchos montos se agrupan para no dibujar barras de un píxel', () => {
    const amounts = Array.from({ length: 48 }, (_, i) => i + 1)
    const heights = barHeights(amounts, 24)
    assert.equal(heights.length, 24)
    assert.equal(heights.at(-1), 100)
  })

  test('sin montos no hay barras', () => {
    assert.deepEqual(barHeights([]), [])
  })

  test('el incremento se redondea a pesos y no pasa del máximo ni baja de cero', () => {
    assert.equal(clampLadderStep(30.6, 66), 31)
    assert.equal(clampLadderStep(500, 66), 66)
    assert.equal(clampLadderStep(-5, 66), 0)
    assert.equal(clampLadderStep(Number.NaN, 66), 0)
    assert.equal(clampLadderStep(10, 0), 0)
  })
})

describe('aportaciones', () => {
  test('diferencia con signo contra el monto sugerido, en centavos', () => {
    assert.equal(contributionDelta(1000, 1100), 100)
    assert.equal(contributionDelta(1000, 900.5), -99.5)
    assert.equal(contributionDelta(0.1, 0.3), 0.2)
  })

  test('sin monto sugerido (tablero sin casilla) no hay diferencia', () => {
    assert.equal(contributionDelta(null, 500), 0)
  })

  const accounts = [
    { id: 'goal', type: 'SAVINGS', status: 'ACTIVE', currency: 'MXN' },
    { id: 'debit', type: 'DEBIT', status: 'ACTIVE', currency: 'MXN' },
    { id: 'other-savings', type: 'SAVINGS', status: 'ACTIVE', currency: 'MXN' },
    { id: 'archived', type: 'SAVINGS', status: 'ARCHIVED', currency: 'MXN' },
    { id: 'usd', type: 'DEBIT', status: 'ACTIVE', currency: 'USD' },
    { id: 'card', type: 'CREDIT_CARD', status: 'ACTIVE', currency: 'MXN' },
    { id: 'afore', type: 'AFORE', status: 'ACTIVE', currency: 'MXN' },
  ]

  test('destino: solo cuentas de ahorro activas', () => {
    assert.deepEqual(
      goalAccounts(accounts).map((a) => a.id),
      ['goal', 'other-savings'],
    )
  })

  test('origen: débito o ahorro activas, distinta de la destino y en la misma moneda', () => {
    assert.deepEqual(
      sourceAccounts(accounts, { accountId: 'goal', currency: 'MXN' }).map((a) => a.id),
      ['debit', 'other-savings'],
    )
  })
})

describe('metas', () => {
  test('hay meta activa solo si alguna está ACTIVE', () => {
    assert.equal(hasActiveGoal([]), false)
    assert.equal(hasActiveGoal([{ status: 'COMPLETED' }, { status: 'CANCELLED' }]), false)
    assert.equal(hasActiveGoal([{ status: 'CANCELLED' }, { status: 'ACTIVE' }]), true)
  })

  const translate = (key: string, params: Record<string, string | number>) => `${key}${params.year ? `:${params.year}` : ''}`

  test('nombre sugerido con el año si el plazo termina el 31 de diciembre del mismo año', () => {
    assert.equal(suggestedGoalName({ startDate: '2027-01-01', endDate: '2027-12-31' }, translate), 'wizard.defaultNameYear:2027')
    assert.equal(suggestedGoalName({ startDate: '2026-03-10', endDate: '2026-12-31' }, translate), 'wizard.defaultNameYear:2026')
  })

  test('un plazo semestral o personalizado usa el nombre genérico', () => {
    assert.equal(suggestedGoalName({ startDate: '2027-01-01', endDate: '2027-06-30' }, translate), 'wizard.defaultName')
  })
})
