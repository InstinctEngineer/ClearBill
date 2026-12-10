'use client'

import { useEffect, useMemo, useState } from 'react'
import Navigation from '@/components/Navigation'
import AmountsToggle from '@/components/AmountsToggle'
import { YearTabs } from '@/components/ReportUI'
import { ChevronDown, ChevronRight, FileText, DollarSign, TrendingUp, Calendar, CheckCircle, Scale } from 'lucide-react'
import { useShowAmounts } from '@/lib/hooks/useShowAmounts'
import { ALL_YEARS, matchesYear, yearFilterLabel, yearList, type YearFilter } from '@/lib/yearFilter'

const THIS_YEAR = new Date().getFullYear()
const SUMMED = ['totalIncome', 'totalExpenses', 'totalTax', 'paidIncome', 'unpaidIncome'] as const
type Totals = Record<(typeof SUMMED)[number], number>

/** Add up the selected years' totals, rounded to cents. */
function sumYears(years: YearSummary[]): Totals {
  const totals = Object.fromEntries(SUMMED.map((key) => [key, 0])) as Totals
  for (const year of years) for (const key of SUMMED) totals[key] += year[key]
  for (const key of SUMMED) totals[key] = Math.round(totals[key] * 100) / 100
  return totals
}

interface MonthSummary {
  month: number
  monthName: string
  totalIncome: number
  totalExpenses: number
  totalTax: number
  invoiceCount: number
}

interface YearSummary {
  year: number
  totalIncome: number
  totalExpenses: number
  totalTax: number
  paidIncome: number
  unpaidIncome: number
  months: MonthSummary[]
}

interface SummaryData {
  years: YearSummary[]
  receipts: Record<number, Record<number, any[]>>
  totals: {
    allTimeIncome: number
    allTimeExpenses: number
    allTimeTax: number
  }
  /** Null whenever debt tracking is switched off in Settings. */
  debtTracking: {
    totalDebt: number
    totalRepaid: number
    remainingDebt: number
    percentageRepaid: number
  } | null
}

export default function SummaryPage() {
  const [data, setData] = useState<SummaryData | null>(null)
  const [loading, setLoading] = useState(true)
  const [expandedYears, setExpandedYears] = useState<Set<number>>(new Set([THIS_YEAR]))
  const [filter, setFilter] = useState<YearFilter>(THIS_YEAR)
  const { shown, toggle, money } = useShowAmounts()

  const years = useMemo(() => yearList(data?.years.map((y) => y.year) ?? [], THIS_YEAR), [data])
  const selectedYears = useMemo(() => data?.years.filter((y) => matchesYear(y.year, filter)) ?? [], [data, filter])
  const totals = useMemo(() => sumYears(selectedYears), [selectedYears])
  const label = yearFilterLabel(filter)

  const selectYear = (year: number) => {
    setFilter(year)
    setExpandedYears((prev) => new Set(prev).add(year))
  }

  useEffect(() => {
    fetchSummary()
  }, [])

  const fetchSummary = async () => {
    try {
      const res = await fetch('/api/summary')
      if (res.ok) {
        const summaryData = await res.json()
        setData(summaryData)
      }
    } catch (error) {
      console.error('Error fetching summary:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleYear = (year: number) => {
    const newExpanded = new Set(expandedYears)
    if (newExpanded.has(year)) {
      newExpanded.delete(year)
    } else {
      newExpanded.add(year)
    }
    setExpandedYears(newExpanded)
  }

  if (loading) {
    return (
      <div className="flex h-full">
        <Navigation />
        <div className="flex-1 md:pl-64 flex items-center justify-center">
          <div className="text-gray-500 dark:text-gray-400">Loading summary...</div>
        </div>
      </div>
    )
  }

  if (!data || data.years.length === 0) {
    return (
      <div className="flex h-full">
        <Navigation />
        <div className="flex-1 md:pl-64">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Financial Summary
            </h1>
            <div className="mt-8 text-center text-gray-500 dark:text-gray-400">
              No financial data available. Create some invoices to see your summary.
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full">
      <Navigation />

      <div className="flex-1 md:pl-64">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Header */}
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                Financial Summary
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Income, expenses, and tax breakdown by year and month
              </p>
            </div>
            <AmountsToggle shown={shown} onToggle={toggle} />
          </div>

          <YearTabs years={years} selected={filter} onSelect={selectYear} onSelectAll={() => setFilter(ALL_YEARS)} label="Summary year" />

          {/* Stats for the selected year (or all years) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-4 text-white">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm text-green-100">{label} Income</p>
                <DollarSign className="h-6 w-6 text-green-200" />
              </div>
              <p className="text-2xl font-bold">
                {money(totals.totalIncome)}
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-4 text-white">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm text-purple-100">{label} Expenses</p>
                <TrendingUp className="h-6 w-6 text-purple-200" />
              </div>
              <p className="text-2xl font-bold">
                {money(totals.totalExpenses)}
              </p>
            </div>

            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-lg p-4 text-white">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm text-orange-100">{label} Tax</p>
                <FileText className="h-6 w-6 text-orange-200" />
              </div>
              <p className="text-2xl font-bold">
                {money(totals.totalTax)}
              </p>
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg shadow-lg p-4 text-white">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm text-blue-100">{label} Net Profit</p>
                <Scale className="h-6 w-6 text-blue-200" />
              </div>
              <p className="text-2xl font-bold">
                {money(totals.totalIncome - totals.totalExpenses)}
              </p>
            </div>
          </div>

          {/* Payment Status */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow mb-6 p-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Payment Status, {label}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div>
                  <p className="text-xs text-green-700 dark:text-green-400 mb-1">Paid Income</p>
                  <p className="text-xl font-bold text-green-900 dark:text-green-300">
                    {money(totals.paidIncome)}
                  </p>
                </div>
                <div className="h-10 w-10 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <div>
                  <p className="text-xs text-orange-700 dark:text-orange-400 mb-1">Unpaid Income</p>
                  <p className="text-xl font-bold text-orange-900 dark:text-orange-300">
                    {money(totals.unpaidIncome)}
                  </p>
                </div>
                <div className="h-10 w-10 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Debt Tracking (opt-in via Settings) */}
          {data.debtTracking && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow mb-6 p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Debt Repayment Tracking
                </h2>
                {data.debtTracking.percentageRepaid >= 100 && (
                  <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-xs font-semibold">Fully Repaid!</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-xs text-blue-700 dark:text-blue-400 mb-1">Total Debt</p>
                  <p className="text-xl font-bold text-blue-900 dark:text-blue-300">
                    {money(data.debtTracking.totalDebt)}
                  </p>
                </div>

                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <p className="text-xs text-green-700 dark:text-green-400 mb-1">Repaid via Discounts</p>
                  <p className="text-xl font-bold text-green-900 dark:text-green-300">
                    {money(data.debtTracking.totalRepaid)}
                  </p>
                </div>

                <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                  <p className="text-xs text-orange-700 dark:text-orange-400 mb-1">Remaining Balance</p>
                  <p className="text-xl font-bold text-orange-900 dark:text-orange-300">
                    {money(Math.max(0, data.debtTracking.remainingDebt))}
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                    Repayment Progress
                  </span>
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {Math.min(100, data.debtTracking.percentageRepaid).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${Math.min(100, data.debtTracking.percentageRepaid)}%` }}
                  />
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                Debt is being repaid through discounted services. Check individual invoices to see which line items apply to debt repayment.
              </p>
            </div>
          )}

          {/* Yearly Breakdown */}
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Yearly Breakdown
            </h2>

            {selectedYears.length === 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 text-center text-sm text-gray-500 dark:text-gray-400">
                No invoices in {label}.
              </div>
            )}

            {selectedYears.map((yearData) => (
              <div key={yearData.year} className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                {/* Year Header */}
                <button
                  onClick={() => toggleYear(yearData.year)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    {expandedYears.has(yearData.year) ? (
                      <ChevronDown className="h-4 w-4 text-gray-400" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    )}
                    <span className="text-lg font-bold text-gray-900 dark:text-white">
                      {yearData.year}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 sm:gap-6">
                    <div className="text-right">
                      <p className="text-xs text-gray-600 dark:text-gray-400">Income</p>
                      <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                        {money(yearData.totalIncome)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-600 dark:text-gray-400">Expenses</p>
                      <p className="text-sm font-semibold text-purple-600 dark:text-purple-400">
                        {money(yearData.totalExpenses)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-600 dark:text-gray-400">Tax</p>
                      <p className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                        {money(yearData.totalTax)}
                      </p>
                    </div>
                  </div>
                </button>

                {/* Monthly Breakdown */}
                {expandedYears.has(yearData.year) && (
                  <div className="border-t border-gray-200 dark:border-gray-700">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-900">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                              Month
                            </th>
                            <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                              Invoices
                            </th>
                            <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                              Income
                            </th>
                            <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                              Expenses
                            </th>
                            <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                              Tax
                            </th>
                            <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                              Net
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                          {yearData.months.map((month) => (
                            <tr key={month.month} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                              <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                                {month.monthName}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-right text-gray-900 dark:text-white">
                                {month.invoiceCount}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-right font-semibold text-green-600 dark:text-green-400">
                                {money(month.totalIncome)}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-right font-semibold text-purple-600 dark:text-purple-400">
                                {money(month.totalExpenses)}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-right font-semibold text-orange-600 dark:text-orange-400">
                                {money(month.totalTax)}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-right font-bold text-gray-900 dark:text-white">
                                {money(month.totalIncome - month.totalExpenses)}
                              </td>
                            </tr>
                          ))}
                          {/* Year Total Row */}
                          <tr className="bg-gray-100 dark:bg-gray-900 font-bold">
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                              {yearData.year} Total
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-right text-gray-900 dark:text-white">
                              {yearData.months.reduce((sum, m) => sum + m.invoiceCount, 0)}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-right text-green-600 dark:text-green-400">
                              {money(yearData.totalIncome)}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-right text-purple-600 dark:text-purple-400">
                              {money(yearData.totalExpenses)}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-right text-orange-600 dark:text-orange-400">
                              {money(yearData.totalTax)}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-right text-gray-900 dark:text-white">
                              {money(yearData.totalIncome - yearData.totalExpenses)}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  )
}
