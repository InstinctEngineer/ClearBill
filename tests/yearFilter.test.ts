import { test } from 'node:test'
import assert from 'node:assert/strict'

import { matchesYear, yearFilterLabel, yearList } from '../lib/yearFilter'

test('yearList dedupes and sorts newest first', () => {
  assert.deepEqual(yearList([2025, 2026, 2025], 2026), [2026, 2025])
  assert.deepEqual(yearList([], 2026), [2026])
})

test('a single year never matches another year; all matches everything', () => {
  assert.equal(matchesYear(2025, 2026), false)
  assert.equal(matchesYear(2026, 2026), true)
  assert.equal(matchesYear(2025, 'all'), true)
  assert.equal(yearFilterLabel('all'), 'All years')
  assert.equal(yearFilterLabel(2026), '2026')
})
