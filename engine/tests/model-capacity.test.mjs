import assert from 'node:assert/strict'
import { test } from 'node:test'

import { diminishingInputEfficiency } from '../src/models/sm04.mjs'
import { urbanAgglomeration, urbanCongestion } from '../src/models/sm05.mjs'
import { administrativeCapacity } from '../src/models/sm07.mjs'
import { reserveAfterExtraction } from '../src/models/sm16.mjs'

test('agricultural input efficiency saturates without imposing a yield ceiling', () => {
  assert.equal(diminishingInputEfficiency(1, 0), 0)
  assert.equal(diminishingInputEfficiency(0, 1), 0)
  assert.ok(diminishingInputEfficiency(1, 1) > 0)
  assert.ok(diminishingInputEfficiency(2, 1) > diminishingInputEfficiency(1, 1))
  assert.equal(diminishingInputEfficiency(1000, 1), 1)
})

test('agglomeration and congestion use independent coefficients', () => {
  assert.equal(urbanAgglomeration(100, 100, 0.5), 1 + 0.5 * Math.LN2)
  assert.equal(urbanCongestion(100, 100, 1), 0.5)
  assert.equal(urbanCongestion(100, 100, 0), 1)
  assert.throws(() => urbanAgglomeration(1, 0, 1), RangeError)
  assert.throws(() => urbanCongestion(1, 0, 1), RangeError)
})

test('administrative capacity accounts for personnel and resource shortages', () => {
  const factors = { personnel: 100, outputPerPerson: 2, technology: 1.5, efficiency: 0.5, resources: 0.5 }
  assert.equal(administrativeCapacity(factors), 75)
  assert.equal(administrativeCapacity({ ...factors, resources: 0 }), 0)
})

test('finite-resource extraction preserves the physical balance', () => {
  assert.equal(reserveAfterExtraction(70, 12), 58)
  assert.equal(reserveAfterExtraction(30, 30), 0)
  assert.throws(() => reserveAfterExtraction(30, 31), RangeError)
  assert.throws(() => reserveAfterExtraction(30, -1), RangeError)
})
