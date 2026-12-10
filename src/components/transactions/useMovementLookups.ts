import { useMemo } from 'react'
import type { Account } from '../../api/accountsApi'
import type { Category } from '../../api/categoriesApi'
import type { MovementLookups } from './DayMovementsCard'

/** Nombres de categoría/cuenta y moneda por id, para las filas de movimientos. */
export function useMovementLookups(categories: readonly Category[] | undefined, accounts: readonly Account[] | undefined): MovementLookups {
  return useMemo(() => {
    const categoryNames = new Map((categories ?? []).map((c) => [c.id, c.name]))
    const accountsById = new Map((accounts ?? []).map((a) => [a.id, a]))
    return {
      categoryName: (id) => categoryNames.get(id),
      accountName: (id) => accountsById.get(id)?.name,
      currencyOf: (id) => accountsById.get(id)?.currency ?? 'MXN',
    }
  }, [categories, accounts])
}
