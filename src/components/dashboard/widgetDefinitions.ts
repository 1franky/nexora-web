export type WidgetId =
  | 'monthHero'
  | 'todayStats'
  | 'nextCardPayment'
  | 'upcomingPayments'
  | 'lastSevenDays'
  | 'recentTransactions'
  | 'netWorth'
  | 'availableBalance'
  | 'creditCardDebt'
  | 'availableCredit'
  | 'incomeThisMonth'
  | 'expenseThisMonth'
  | 'monthlyBalance'
  | 'installments'
  | 'expensesByCategory'
  | 'incomeByCategory'
  | 'netWorthEvolution'
  | 'expenseEvolution'

export interface WidgetDefinition {
  id: WidgetId
  /** Clave de traducción en el namespace "dashboard" — solo para el diálogo de personalización (cada widget ya rotula su propio título al renderizarse). */
  titleKey: string
  size: 'quarter' | 'half'
  /** Visible para un usuario nuevo. Los que repiten lo que ya dice el hero del mes arrancan ocultos. */
  defaultVisible: boolean
}

/**
 * Catálogo de widgets del dashboard (plan.md, sección 10). El orden de este
 * arreglo es el layout por defecto; desde W14.2 sigue la forma de la
 * referencia del rediseño: hero del mes, Hoy/Semana/Prom. diario, próximo
 * pago de tarjeta, próximos pagos, últimos 7 días y luego el resto.
 * Ingresos/gastos/balance del mes arrancan ocultos porque el hero ya los
 * muestra (siguen disponibles en "Personalizar").
 */
export const WIDGET_DEFINITIONS: WidgetDefinition[] = [
  { id: 'monthHero', titleKey: 'hero.widget', size: 'half', defaultVisible: true },
  { id: 'todayStats', titleKey: 'today.widget', size: 'half', defaultVisible: true },
  { id: 'nextCardPayment', titleKey: 'nextCardPayment.title', size: 'half', defaultVisible: true },
  { id: 'upcomingPayments', titleKey: 'upcoming.title', size: 'half', defaultVisible: true },
  { id: 'lastSevenDays', titleKey: 'lastSevenDays.title', size: 'half', defaultVisible: true },
  { id: 'recentTransactions', titleKey: 'recentTransactions.heading', size: 'half', defaultVisible: true },
  { id: 'netWorth', titleKey: 'netWorth', size: 'quarter', defaultVisible: true },
  { id: 'availableBalance', titleKey: 'availableBalance', size: 'quarter', defaultVisible: true },
  { id: 'creditCardDebt', titleKey: 'creditCardDebt', size: 'quarter', defaultVisible: true },
  { id: 'availableCredit', titleKey: 'availableCredit', size: 'quarter', defaultVisible: true },
  { id: 'incomeThisMonth', titleKey: 'monthSummary.incomeThisMonth', size: 'quarter', defaultVisible: false },
  { id: 'expenseThisMonth', titleKey: 'monthSummary.expenseThisMonth', size: 'quarter', defaultVisible: false },
  { id: 'monthlyBalance', titleKey: 'monthSummary.monthlyBalance', size: 'quarter', defaultVisible: false },
  { id: 'installments', titleKey: 'creditCards.installmentsWidget', size: 'half', defaultVisible: true },
  { id: 'expensesByCategory', titleKey: 'monthSummary.expensesByCategory', size: 'half', defaultVisible: true },
  { id: 'incomeByCategory', titleKey: 'monthSummary.incomeByCategory', size: 'half', defaultVisible: true },
  { id: 'netWorthEvolution', titleKey: 'trends.netWorthEvolution', size: 'half', defaultVisible: true },
  { id: 'expenseEvolution', titleKey: 'trends.expenseEvolution', size: 'half', defaultVisible: true },
]

export const WIDGET_BY_ID: Record<WidgetId, WidgetDefinition> = Object.fromEntries(
  WIDGET_DEFINITIONS.map((w) => [w.id, w]),
) as Record<WidgetId, WidgetDefinition>
