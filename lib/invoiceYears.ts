/**
 * Year scoping for the invoices list.
 *
 * An invoice belongs to the year of its `date` (the billing period: one
 * invoice per client per month, dated the 1st). Years are never mixed so the
 * list and its totals line up with a single tax year.
 */
import { yearOfDateOnly } from './utils/dates'
import { matchesYear, yearList, type YearFilter } from './yearFilter'

type Dated = { date: string }

/** Years with invoices, newest first, always including `alwaysInclude` (e.g. this year). */
export function invoiceYears(invoices: Dated[], ...alwaysInclude: number[]): number[] {
  return yearList(invoices.map((invoice) => yearOfDateOnly(invoice.date)), ...alwaysInclude)
}

/** Invoices whose billing period falls in `year` (or every invoice for 'all'), order preserved. */
export function invoicesForYear<T extends Dated>(invoices: T[], year: YearFilter): T[] {
  return invoices.filter((invoice) => matchesYear(yearOfDateOnly(invoice.date), year))
}

type Summable = { total: number; tax_set_aside: number; paid: boolean; waived?: boolean | null; days_overdue: number }

export interface InvoiceYearSummary {
  count: number
  billed: number
  taxSetAside: number
  unpaidCount: number
  unpaidAmount: number
  overdueCount: number
  overdueAmount: number
}

/** Totals for one year's invoices. Waived invoices count toward nothing owed. */
export function summarizeInvoices(invoices: Summable[]): InvoiceYearSummary {
  const round = (n: number) => Math.round(n * 100) / 100
  const summary: InvoiceYearSummary = {
    count: invoices.length, billed: 0, taxSetAside: 0,
    unpaidCount: 0, unpaidAmount: 0, overdueCount: 0, overdueAmount: 0,
  }
  for (const invoice of invoices) {
    if (invoice.waived) continue
    summary.billed += invoice.total
    summary.taxSetAside += invoice.tax_set_aside
    if (invoice.paid) continue
    summary.unpaidCount++
    summary.unpaidAmount += invoice.total
    if (invoice.days_overdue > 0) {
      summary.overdueCount++
      summary.overdueAmount += invoice.total
    }
  }
  summary.billed = round(summary.billed)
  summary.taxSetAside = round(summary.taxSetAside)
  summary.unpaidAmount = round(summary.unpaidAmount)
  summary.overdueAmount = round(summary.overdueAmount)
  return summary
}
