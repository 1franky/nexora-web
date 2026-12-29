import { apiClient } from './client'
import type { AccountType } from './accountsApi'

/** SEMIMONTHLY = quincenal (días 15 y último del mes); MONTHLY = el día que elija el usuario. */
export type SavingsFrequency = 'SEMIMONTHLY' | 'MONTHLY'
export type SavingsStrategy = 'FIXED' | 'LADDER_UP' | 'LADDER_DOWN' | 'LADDER_SHUFFLED' | 'BOARD' | 'ROULETTE'
export type SavingsGoalStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED'
/** COVERED = ya no hace falta para llegar a la meta. */
export type SavingsSlotStatus = 'PENDING' | 'PAID' | 'COVERED'

/** Espejo de SavingsPlanPreviewRequest en nexora-api (B16, plan-metas-ahorro.md). */
export interface SavingsPlanPreviewRequest {
  /** Pesos enteros, en la moneda de la cuenta destino. */
  targetAmount: number
  frequency: SavingsFrequency
  /** Solo MONTHLY (1-31); si el mes no tiene ese día, cae en el último. */
  dayOfMonth?: number
  startDate: string
  /** Inclusive. */
  endDate: string
  /** Incremento de las escaleras en pesos enteros; si se omite, el backend sugiere uno. */
  ladderStep?: number
  /** Semilla del orden aleatorio; mandarla al crear conserva el orden que vio el usuario. */
  seed?: number
}

export interface SavingsPlanOption {
  strategy: SavingsStrategy
  /** En el orden de los periodos (BOARD/ROULETTE: las casillas, de menor a mayor). */
  amounts: number[]
  minAmount: number
  maxAmount: number
}

export interface SavingsPlanPreview {
  periodCount: number
  dates: string[]
  ladderStep: number
  /** El incremento más grande posible para esta meta y plazo. */
  maxLadderStep: number
  seed: number
  plans: SavingsPlanOption[]
}

export interface CreateSavingsGoalRequest extends SavingsPlanPreviewRequest {
  name: string
  /** Cuenta SAVINGS activa; no se puede cambiar después. */
  accountId: string
  strategy: SavingsStrategy
}

/** Solo cambian el nombre y la meta: la diferencia se reparte entre lo pendiente. */
export interface UpdateSavingsGoalRequest {
  name: string
  targetAmount: number
}

export interface ContributionRequest {
  periodId: string
  /** DEBIT o SAVINGS activa, distinta de la cuenta de la meta y en la misma moneda. */
  fromAccountId: string
  /** Por defecto, el monto que toca. Si es menor, lo que falta se reparte en lo pendiente; si es mayor, lo pendiente no cambia. */
  amount?: number
  /** Por defecto, hoy. */
  date?: string
  /** Solo BOARD: la casilla que se tacha. */
  cellId?: string
}

export interface SavingsContribution {
  id: string
  fromAccountId: string
  amount: number
  date: string
  transferGroupId: string
}

export interface SavingsPeriod {
  id: string
  number: number
  dueDate: string
  status: SavingsSlotStatus
  /** Pendiente y con fecha anterior a hoy. */
  overdue: boolean
  cellId: string | null
  /** Lo que toca (o lo aportado si está pagado); null en tablero sin elegir o ruleta sin girar. */
  amount: number | null
  contributions: SavingsContribution[]
}

export interface SavingsCell {
  id: string
  position: number
  /** null en la ruleta mientras no se sortee. */
  amount: number | null
  status: SavingsSlotStatus
  periodId: string | null
}

/** Espejo de SavingsGoalResponse en nexora-api. */
export interface SavingsGoal {
  id: string
  name: string
  accountId: string
  accountName: string
  accountType: AccountType
  currency: string
  targetAmount: number
  /** Suma de las aportaciones registradas (no el saldo de la cuenta). */
  contributedAmount: number
  remainingAmount: number
  percent: number
  status: SavingsGoalStatus
  strategy: SavingsStrategy
  frequency: SavingsFrequency
  dayOfMonth: number | null
  startDate: string
  endDate: string
  ladderStep: number | null
  /** Periodos seguidos pagados a tiempo, hasta hoy. */
  streak: number
  periodCount: number
  paidPeriodCount: number
  /** El periodo pendiente más antiguo (puede estar atrasado); null si no queda ninguno. */
  nextPeriod: SavingsPeriod | null
  periods: SavingsPeriod[]
  cells: SavingsCell[]
  createdAt: string
}

/** Los seis planes para el monto y plazo dados, sin guardar nada. */
export async function previewSavingsPlans(request: SavingsPlanPreviewRequest): Promise<SavingsPlanPreview> {
  const { data } = await apiClient.post<SavingsPlanPreview>('/savings-goals/preview', request)
  return data
}

/** Activas primero (por fecha de fin), luego cumplidas y canceladas. */
export async function listSavingsGoals(): Promise<SavingsGoal[]> {
  const { data } = await apiClient.get<SavingsGoal[]>('/savings-goals')
  return data
}

export async function getSavingsGoal(id: string): Promise<SavingsGoal> {
  const { data } = await apiClient.get<SavingsGoal>(`/savings-goals/${id}`)
  return data
}

export async function createSavingsGoal(request: CreateSavingsGoalRequest): Promise<SavingsGoal> {
  const { data } = await apiClient.post<SavingsGoal>('/savings-goals', request)
  return data
}

export async function updateSavingsGoal(id: string, request: UpdateSavingsGoalRequest): Promise<SavingsGoal> {
  const { data } = await apiClient.put<SavingsGoal>(`/savings-goals/${id}`, request)
  return data
}

/** Baja lógica: las transferencias ya hechas se conservan. */
export async function cancelSavingsGoal(id: string): Promise<void> {
  await apiClient.delete(`/savings-goals/${id}`)
}

/** Registra la transferencia de la cuenta de origen a la de la meta; devuelve la meta actualizada. */
export async function contributeToSavingsGoal(id: string, request: ContributionRequest): Promise<SavingsGoal> {
  const { data } = await apiClient.post<SavingsGoal>(`/savings-goals/${id}/contributions`, request)
  return data
}

/** Borra la aportación y su transferencia; el periodo vuelve a quedar pendiente. */
export async function deleteSavingsContribution(id: string, contributionId: string): Promise<SavingsGoal> {
  const { data } = await apiClient.delete<SavingsGoal>(`/savings-goals/${id}/contributions/${contributionId}`)
  return data
}

/** Solo ROULETTE: sortea una casilla entre las que quedan y la asigna al periodo. No se vuelve a girar. */
export async function spinSavingsPeriod(id: string, periodId: string): Promise<SavingsGoal> {
  const { data } = await apiClient.post<SavingsGoal>(`/savings-goals/${id}/periods/${periodId}/spin`)
  return data
}
