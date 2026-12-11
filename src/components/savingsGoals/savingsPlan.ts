/**
 * Lógica de vista de las metas de ahorro (W15, plan-metas-ahorro.md). Quien
 * calcula periodos y montos es nexora-api (SavingsPlanGenerator); aquí solo
 * va lo que la pantalla necesita antes de llamar al backend (fechas de plazo,
 * propuesta de fin de año) o para mostrar la respuesta (estado del periodo,
 * barras de la minigráfica, cuentas elegibles).
 *
 * Funciones puras sobre fechas ISO "YYYY-MM-DD" (sin Date ni zona horaria)
 * y sin imports de runtime: los tests las corren con `node --test` (ver
 * tests/savingsPlan.test.ts). Los tipos son estructurales para no arrastrar
 * el cliente HTTP a los tests.
 */

export type TermKind = 'ANNUAL' | 'SEMESTER' | 'CUSTOM'
export type StrategyKey = 'FIXED' | 'LADDER_UP' | 'LADDER_DOWN' | 'LADDER_SHUFFLED' | 'BOARD' | 'ROULETTE'
export type PeriodDisplayStatus = 'PAID' | 'COVERED' | 'OVERDUE' | 'PENDING'

export interface Term {
  startDate: string
  /** Inclusive. */
  endDate: string
}

/** Mismo orden en que el backend devuelve los planes de la vista previa. */
export const STRATEGIES: readonly StrategyKey[] = ['FIXED', 'LADDER_UP', 'LADDER_DOWN', 'LADDER_SHUFFLED', 'BOARD', 'ROULETTE']

/** Las que usan el incremento de escalera: todas menos el monto fijo. */
export function usesLadder(strategy: StrategyKey): boolean {
  return strategy !== 'FIXED'
}

function parse(isoDate: string): { year: number; month: number; day: number } {
  const [year, month, day] = isoDate.split('-').map(Number)
  return { year, month, day }
}

function format(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function lengthOfMonth(year: number, month: number): number {
  if (month === 2) return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28
  return [4, 6, 9, 11].includes(month) ? 30 : 31
}

function minusOneDay(isoDate: string): string {
  const { year, month, day } = parse(isoDate)
  if (day > 1) return format(year, month, day - 1)
  if (month > 1) return format(year, month - 1, lengthOfMonth(year, month - 1))
  return format(year - 1, 12, 31)
}

/** Suma meses; si el mes de llegada no tiene ese día, cae en el último (31 ago + 6 = 28 feb). */
export function addMonths(isoDate: string, months: number): string {
  const { year, month, day } = parse(isoDate)
  const index = year * 12 + (month - 1) + months
  const targetYear = Math.floor(index / 12)
  const targetMonth = (index % 12) + 1
  return format(targetYear, targetMonth, Math.min(day, lengthOfMonth(targetYear, targetMonth)))
}

/**
 * Plazo anual = el año calendario. Si es el año en curso, empieza hoy: las
 * fechas que ya pasaron nacerían atrasadas.
 */
export function annualTerm(year: number, today: string): Term {
  const start = format(year, 1, 1)
  return { startDate: today > start && parse(today).year === year ? today : start, endDate: format(year, 12, 31) }
}

/** Plazo semestral = 6 meses desde el inicio: del 1 de enero al 30 de junio. */
export function semesterTerm(startDate: string): Term {
  return { startDate, endDate: minusOneDay(addMonths(startDate, 6)) }
}

/** En noviembre y diciembre el asistente propone de entrada ahorrar para el año siguiente. */
export function isYearEndProposal(today: string): boolean {
  return parse(today).month >= 11
}

/** Año que el asistente propone: el siguiente a fin de año, si no el actual. */
export function proposedYear(today: string): number {
  const { year } = parse(today)
  return isYearEndProposal(today) ? year + 1 : year
}

/** Primer día del año siguiente: inicio sugerido del plazo semestral a fin de año. */
export function proposedStartDate(today: string): string {
  return isYearEndProposal(today) ? format(parse(today).year + 1, 1, 1) : today
}

/** Años que ofrece el plazo anual: el actual y los dos siguientes. */
export function yearOptions(today: string): number[] {
  const { year } = parse(today)
  return [year, year + 1, year + 2]
}

/** Atrasado se calcula en el backend (`overdue`); aquí solo se combina con el estado guardado. */
export function periodDisplayStatus(period: { status: 'PENDING' | 'PAID' | 'COVERED'; overdue: boolean }): PeriodDisplayStatus {
  if (period.status === 'PENDING') return period.overdue ? 'OVERDUE' : 'PENDING'
  return period.status
}

/**
 * Alturas (0-100) de las barras de la minigráfica: proporcionales al monto
 * más alto, con un mínimo para que un monto chico no desaparezca. Si los
 * montos son muchos (una meta quincenal de dos años = 48), se promedian en
 * [maxBars] grupos para que las barras no queden de un píxel.
 */
export function barHeights(amounts: readonly number[], maxBars = 24, minHeight = 6): number[] {
  if (amounts.length === 0) return []
  const groupSize = Math.ceil(amounts.length / maxBars)
  const values: number[] = []
  for (let i = 0; i < amounts.length; i += groupSize) {
    const group = amounts.slice(i, i + groupSize)
    values.push(group.reduce((total, amount) => total + amount, 0) / group.length)
  }
  const max = Math.max(...values)
  if (max <= 0) return values.map(() => minHeight)
  return values.map((value) => Math.max(minHeight, Math.round((value / max) * 100)))
}

/** El incremento elegido, en pesos enteros y entre 0 y el máximo válido para la meta. */
export function clampLadderStep(step: number, maxLadderStep: number): number {
  if (!Number.isFinite(step)) return 0
  return Math.min(Math.max(0, Math.round(step)), Math.max(0, maxLadderStep))
}

/** Diferencia (con signo) entre lo que el usuario aporta y lo que tocaba, redondeada a centavos. */
export function contributionDelta(suggested: number | null, amount: number): number {
  if (suggested === null || !Number.isFinite(amount)) return 0
  return Math.round((amount - suggested) * 100) / 100
}

interface AccountLike {
  id: string
  type: string
  status: string
  currency: string
}

/** Destino de una meta: solo cuentas de ahorro activas. */
export function goalAccounts<T extends AccountLike>(accounts: readonly T[]): T[] {
  return accounts.filter((account) => account.type === 'SAVINGS' && account.status === 'ACTIVE')
}

/** Origen de una aportación: débito o ahorro activas, distinta de la de la meta y en su misma moneda. */
export function sourceAccounts<T extends AccountLike>(accounts: readonly T[], goal: { accountId: string; currency: string }): T[] {
  return accounts.filter(
    (account) =>
      (account.type === 'DEBIT' || account.type === 'SAVINGS') &&
      account.status === 'ACTIVE' &&
      account.id !== goal.accountId &&
      account.currency === goal.currency,
  )
}

/** El asistente se abre solo cuando no hay ninguna meta activa. */
export function hasActiveGoal(goals: readonly { status: string }[]): boolean {
  return goals.some((goal) => goal.status === 'ACTIVE')
}

/** Periodos que se pueden aportar: pendientes (atrasados incluidos), del más antiguo al más reciente. */
export function payablePeriods<T extends { status: string; number: number }>(periods: readonly T[]): T[] {
  return periods.filter((period) => period.status === 'PENDING').sort((a, b) => a.number - b.number)
}

/** Nombre sugerido para la meta según el plazo: «Ahorro 2027» si es un año calendario. */
export function suggestedGoalName(term: Term, translate: (key: string, params: Record<string, string | number>) => string): string {
  const start = parse(term.startDate)
  const end = parse(term.endDate)
  if (start.year === end.year && end.month === 12 && end.day === 31) {
    return translate('wizard.defaultNameYear', { year: start.year })
  }
  return translate('wizard.defaultName', {})
}
