import { test } from 'node:test'
import assert from 'node:assert/strict'

import { invoiceYears, invoicesForYear, summarizeInvoices } from '../lib/invoiceYears'

const INV = (id: number, date: string, total: number, paid = false, days_overdue = 0, waived = false) =>
  ({ id, date, total, tax_set_aside: total * 0.3, paid, waived, days_overdue })

const invoices = [
  INV(1, '2025-11-01', 1000, true),
  INV(2, '2025-12-01', 500, false, 40),
  INV(3, '2026-01-01', 750, true),
  INV(4, '2026-12-01', 300),
  INV(5, '2026-06-01', 200, false, 10, true),
]

test('years come from the billing period, newest first, with this year always present', () => {
  assert.deepEqual(invoiceYears(invoices, 2026), [2026, 2025])
  assert.deepEqual(invoiceYears([], 2026), [2026])
  assert.deepEqual(invoiceYears(invoices, 2027), [2027, 2026, 2025])
})

test('Dec 2025 and Jan 2026 land in different years', () => {
  assert.deepEqual(invoicesForYear(invoices, 2025).map((i) => i.id), [1, 2])
  assert.deepEqual(invoicesForYear(invoices, 2026).map((i) => i.id), [3, 4, 5])
})

test('totals are scoped to one year and skip waived invoices', () => {
  assert.deepEqual(summarizeInvoices(invoicesForYear(invoices, 2025)), {
    count: 2, billed: 1500, taxSetAside: 450,
    unpaidCount: 1, unpaidAmount: 500, overdueCount: 1, overdueAmount: 500,
  })
  assert.deepEqual(summarizeInvoices(invoicesForYear(invoices, 2026)), {
    count: 3, billed: 1050, taxSetAside: 315,
    unpaidCount: 1, unpaidAmount: 300, overdueCount: 0, overdueAmount: 0,
  })
})

test("'all' is an explicit opt-in that returns every year", () => {
  assert.deepEqual(invoicesForYear(invoices, 'all').map((i) => i.id), [1, 2, 3, 4, 5])
})
