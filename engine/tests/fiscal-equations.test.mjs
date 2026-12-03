import assert from 'node:assert/strict'
import { test } from 'node:test'

import { collectedTaxes, expectedLoanReturn } from '../src/models/sm06.mjs'

test('statutory taxes reflect collection capacity and compliance independently', () => {
  const category = { base: 1000, rate: 0.125, compliance: 0.8, capacity: 0.5 }
  assert.equal(collectedTaxes([category, { ...category, capacity: 0 }]), 50)
  assert.equal(collectedTaxes([]), 0)
  assert.throws(() => collectedTaxes([{ ...category, compliance: 1.1 }]), RangeError)
})

test('loan return can be negative and distinguishes default risk from loss severity', () => {
  assert.equal(expectedLoanReturn(256, 0.125, 0.25, 0.25, 8), 8)
  assert.equal(expectedLoanReturn(256, 0.125, 0.5, 0.5, 8), -40)
  assert.throws(() => expectedLoanReturn(256, 0.125, -1, 0.25, 8), RangeError)
})
