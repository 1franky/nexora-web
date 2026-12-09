/** Textos de una fila de Movimientos. Puro (node --test). */
export interface RowNames {
  category?: string
  account?: string
  /** Cuenta del otro lado (transferencias, pagos de tarjeta). */
  counterAccount?: string
  typeLabel: string
}

interface RowSource {
  description: string | null
  merchant: string | null
  /** Negativo si el dinero sale de la cuenta del movimiento. */
  balanceEffect: number
}

function route({ account, counterAccount }: RowNames, outgoing: boolean): string | undefined {
  if (!counterAccount) return account
  return outgoing ? `${account} → ${counterAccount}` : `${counterAccount} → ${account}`
}

/** Título: descripción, comercio, categoría o tipo. Método: `categoría · cuenta` (origen → destino si hay otra cuenta). */
export function rowText(source: RowSource, names: RowNames): { title: string; method: string } {
  const title = source.description || source.merchant || names.category || names.typeLabel
  const category = names.category === title ? undefined : names.category
  return { title, method: [category, route(names, source.balanceEffect < 0)].filter(Boolean).join(' · ') }
}
