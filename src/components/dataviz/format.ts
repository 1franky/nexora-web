const currencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  maximumFractionDigits: 0,
})

const compactCurrencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value)
}

/** Para ejes/etiquetas donde no hay espacio: $4.2K, $1.3M. */
export function formatCurrencyCompact(value: number): string {
  return compactCurrencyFormatter.format(value)
}

const monthLabelFormatter = new Intl.DateTimeFormat('es-MX', { month: 'short' })

/** "2026-08" -> "ago" */
export function formatMonthShort(yearMonth: string): string {
  const [year, month] = yearMonth.split('-').map(Number)
  const label = monthLabelFormatter.format(new Date(year, month - 1, 1))
  return label.replace('.', '')
}

const monthLabelFormatterLong = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' })

/** "2026-08" -> "agosto de 2026" */
export function formatMonthLong(yearMonth: string): string {
  const [year, month] = yearMonth.split('-').map(Number)
  return monthLabelFormatterLong.format(new Date(year, month - 1, 1))
}

const dateFormatter = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' })

/** "2026-08-28" -> "28 ago" */
export function formatDateShort(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return dateFormatter.format(new Date(year, month - 1, day)).replace('.', '')
}

const dayLongFormatter = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })

/** "2026-12-03" -> "Jueves 3 de diciembre" (encabezado de un día en Movimientos). */
export function formatDayLong(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  const text = dayLongFormatter.format(new Date(year, month - 1, day)).replace(',', '')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const currencyFormattersByCode = new Map<string, Intl.NumberFormat>()

/**
 * A diferencia de formatCurrency (fijo a MXN: el dashboard siempre agrega en
 * la moneda base), esto respeta la moneda propia de cada cuenta/movimiento
 * — necesario en cuanto hay más de una cuenta y no todas son MXN.
 */
export function formatCurrencyIn(value: number, currencyCode: string): string {
  let formatter = currencyFormattersByCode.get(currencyCode)
  if (!formatter) {
    try {
      formatter = new Intl.NumberFormat('es-MX', { style: 'currency', currency: currencyCode })
    } catch {
      formatter = undefined
    }
    if (formatter) currencyFormattersByCode.set(currencyCode, formatter)
  }
  return formatter ? formatter.format(value) : `${value.toFixed(2)} ${currencyCode}`
}

const dateWithYearFormatter = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })

/** "2027-03-03" -> "3 mar 2027" — cuando la fecha puede caer en otro año (p. ej. un cargo anual). */
export function formatDateWithYear(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return dateWithYearFormatter.format(new Date(year, month - 1, day)).replace('.', '')
}

const moneyFormatters = new Map<string, Intl.NumberFormat>()

function moneyFormatter(currency: string, decimals: 0 | 2): Intl.NumberFormat {
  const key = `${currency}:${decimals}`
  let formatter = moneyFormatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat('es-MX', { style: 'currency', currency, minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    moneyFormatters.set(key, formatter)
  }
  return formatter
}

/**
 * Regla única de montos del rediseño (web y Android): 2 decimales solo si
 * hay centavos distintos de cero ($4,384.30, $202.50); si es entero, sin
 * decimales ($14,500). Los centavos se miden ya redondeados, para que el
 * ruido de punto flotante (0.1 + 0.2, 1.999) no decida.
 */
export function formatMoney(value: number, currency = 'MXN'): string {
  // Se decide con el mismo redondeo de Intl (sobre el número escrito, mitad hacia arriba):
  // multiplicar por 100 arrastra el error binario (1.005 * 100 = 100.4999…).
  const withCents = moneyFormatter(currency, 2).formatToParts(value)
  const cents = withCents.find((part) => part.type === 'fraction')?.value
  return cents === '00' ? moneyFormatter(currency, 0).format(value) : withCents.map((part) => part.value).join('')
}

const oneDecimal = (value: number) => Math.round(value * 10) / 10

/**
 * Para celdas sin espacio (calendario): $512, $1.5k, $1.3M. Los cortes se
 * deciden ya redondeados, para que $999.60 no se muestre como "$1000" ni
 * $999,960 como "$1000k".
 */
export function formatMoneyShort(value: number): string {
  const sign = value < 0 ? '-' : ''
  const abs = Math.abs(value)
  const thousands = oneDecimal(abs / 1_000)
  if (thousands >= 1_000) return `${sign}$${oneDecimal(abs / 1_000_000)}M`
  if (Math.round(abs) >= 1_000) return `${sign}$${thousands}k`
  return `${sign}$${Math.round(abs)}`
}
