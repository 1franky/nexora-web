import { useMemo } from 'react'
import type { Transaction } from '../../api/transactionsApi'
import type { YearMonth } from '../ui/calendar'
import { averagesIn, isIncome, monthlySeries, sharesIn, totalsIn, variation } from './monthMetrics'
import { previousRange, type DateRange } from './range'

const byCategory = (transaction: Transaction) => transaction.categoryId ?? ''

/** Todo lo que muestra Métricas para el rango efectivo (mes o filtros), más la tendencia de `trendMonths`. */
export function useReportMetrics(transactions: readonly Transaction[], range: DateRange, today: string, trendMonths: readonly YearMonth[]) {
  return useMemo(() => {
    const totals = totalsIn(transactions, range)
    return {
      totals,
      averages: averagesIn(totals.spending, range, today),
      change: variation(totals.spending, totalsIn(transactions, previousRange(range)).spending),
      spendingByCategory: sharesIn(transactions, range, byCategory),
      incomeByCategory: sharesIn(transactions, range, byCategory, isIncome),
      byAccount: sharesIn(transactions, range, (transaction) => transaction.accountId),
      series: monthlySeries(transactions, trendMonths),
    }
  }, [transactions, range, today, trendMonths])
}

export type ReportMetrics = ReturnType<typeof useReportMetrics>
