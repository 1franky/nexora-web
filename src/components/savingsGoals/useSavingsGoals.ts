import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import {
  cancelSavingsGoal,
  contributeToSavingsGoal,
  createSavingsGoal,
  deleteSavingsContribution,
  getSavingsGoal,
  listSavingsGoals,
  previewSavingsPlans,
  spinSavingsPeriod,
  updateSavingsGoal,
  type ContributionRequest,
  type CreateSavingsGoalRequest,
  type SavingsGoal,
  type SavingsPlanPreviewRequest,
  type UpdateSavingsGoalRequest,
} from '../../api/savingsGoalsApi'

/**
 * Hooks de React Query de metas de ahorro (W15). La lista va en
 * ['savingsGoals'] y cada detalle en ['savingsGoals', id]: invalidar
 * ['savingsGoals'] refresca ambos.
 */
export function useSavingsGoals() {
  return useQuery({ queryKey: ['savingsGoals'], queryFn: listSavingsGoals })
}

export function useSavingsGoal(id: string | undefined) {
  return useQuery({ queryKey: ['savingsGoals', id], queryFn: () => getSavingsGoal(id as string), enabled: Boolean(id) })
}

/** Vista previa de los seis planes; conserva la anterior mientras llega la nueva para que las tarjetas no parpadeen. */
export function useSavingsPlanPreview(request: SavingsPlanPreviewRequest | null) {
  return useQuery({
    queryKey: ['savingsPlanPreview', request],
    queryFn: () => previewSavingsPlans(request as SavingsPlanPreviewRequest),
    enabled: request !== null,
    placeholderData: keepPreviousData,
    retry: false,
    staleTime: Infinity,
  })
}

/** Deja la meta que devolvió el backend en el caché del detalle y refresca la lista. */
function storeGoal(queryClient: QueryClient, goal: SavingsGoal) {
  queryClient.setQueryData(['savingsGoals', goal.id], goal)
  void queryClient.invalidateQueries({ queryKey: ['savingsGoals'], exact: true })
}

/** Aportar o borrar una aportación mueve dinero entre cuentas: también se refresca lo que depende de los movimientos. */
function invalidateMoney(queryClient: QueryClient) {
  for (const key of ['transactions', 'accounts', 'dashboard', 'reports', 'notifications']) {
    void queryClient.invalidateQueries({ queryKey: [key] })
  }
}

interface MutationCallbacks<T> {
  onSuccess?: (goal: T) => void
  onError?: (error: unknown) => void
}

export function useCreateSavingsGoal(options: MutationCallbacks<SavingsGoal> = {}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateSavingsGoalRequest) => createSavingsGoal(request),
    onSuccess: (goal) => {
      storeGoal(queryClient, goal)
      options.onSuccess?.(goal)
    },
    onError: options.onError,
  })
}

export function useUpdateSavingsGoal(id: string, options: MutationCallbacks<SavingsGoal> = {}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: UpdateSavingsGoalRequest) => updateSavingsGoal(id, request),
    onSuccess: (goal) => {
      storeGoal(queryClient, goal)
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      options.onSuccess?.(goal)
    },
    onError: options.onError,
  })
}

export function useCancelSavingsGoal(id: string, options: MutationCallbacks<void> = {}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => cancelSavingsGoal(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['savingsGoals'] })
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      options.onSuccess?.()
    },
    onError: options.onError,
  })
}

export function useContribute(id: string, options: MutationCallbacks<SavingsGoal> = {}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: ContributionRequest) => contributeToSavingsGoal(id, request),
    onSuccess: (goal) => {
      storeGoal(queryClient, goal)
      invalidateMoney(queryClient)
      options.onSuccess?.(goal)
    },
    onError: options.onError,
  })
}

export function useDeleteContribution(id: string, options: MutationCallbacks<SavingsGoal> = {}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (contributionId: string) => deleteSavingsContribution(id, contributionId),
    onSuccess: (goal) => {
      storeGoal(queryClient, goal)
      invalidateMoney(queryClient)
      options.onSuccess?.(goal)
    },
    onError: options.onError,
  })
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * Gira la ruleta. [minDurationMs] es lo que dura la animación: el resultado
 * no entra al caché (y no se revela en ningún lado) antes de que termine.
 */
export function useSpin(id: string, options: MutationCallbacks<SavingsGoal> & { minDurationMs?: number } = {}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (periodId: string) => {
      const [goal] = await Promise.all([spinSavingsPeriod(id, periodId), wait(options.minDurationMs ?? 0)])
      return goal
    },
    onSuccess: (goal) => {
      storeGoal(queryClient, goal)
      options.onSuccess?.(goal)
    },
    onError: options.onError,
  })
}
