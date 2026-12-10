/**
 * Tests for carrying recurring line items onto a client's next invoice.
 * Run with: npm test
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { recurringCopies } from '../lib/lineItems'
import { draftFromLineItem, draftToPayload } from '../lib/lineItemGrid'
import type { LineItem } from '../lib/types/database.types'

const item = (overrides: Partial<LineItem>): LineItem => ({
  id: 1,
  invoice_id: 10,
  description: 'Hosting',
  quantity: 1,
  unit_rate: 25,
  item_type: 'OTHER',
  date: '2026-11-01',
  discount_percentage: 0,
  discount_reason: null,
  applies_to_debt: false,
  client_pays: true,
  recurring: true,
  created_at: '2026-11-01T00:00:00Z',
  ...overrides,
})

test('only recurring items are copied', () => {
  const copies = recurringCopies(
    [item({ id: 1 }), item({ id: 2, description: 'One-off', recurring: false })],
    20,
    '2026-12-01'
  )
  assert.equal(copies.length, 1)
  assert.equal(copies[0].description, 'Hosting')
})

test('copies move to the new invoice and its date, and stay recurring', () => {
  const [copy] = recurringCopies([item({ discount_percentage: 10, discount_reason: 'Loyal' })], 20, '2026-12-01')
  assert.deepEqual(copy, {
    invoice_id: 20,
    description: 'Hosting',
    quantity: 1,
    unit_rate: 25,
    item_type: 'OTHER',
    date: '2026-12-01',
    discount_percentage: 10,
    discount_reason: 'Loyal',
    applies_to_debt: false,
    client_pays: true,
    recurring: true,
  })
})

test('no recurring items means no copies', () => {
  assert.deepEqual(recurringCopies([item({ recurring: false })], 20, '2026-12-01'), [])
})

test('the grid round-trips the recurring flag', () => {
  assert.equal(draftFromLineItem(item({ recurring: true })).recurring, true)
  assert.equal(draftToPayload(draftFromLineItem(item({ recurring: false }))).recurring, false)
})
