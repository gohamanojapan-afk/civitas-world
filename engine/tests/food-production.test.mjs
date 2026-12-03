import assert from 'node:assert/strict'
import { test } from 'node:test'
import { agriculturalInputFactor, cropOutput, foodTradeMargin } from '../src/models/sm04.mjs'

test('crop output is limited by input availability and soil fertility', () => {
  const inputFactor = agriculturalInputFactor({ labor: 1, water: 0.5, seed: 1, energy: 1, materials: 1 })
  const crop = { area: 100, potentialYield: 4, suitability: 0.75, fertility: 0.8, inputFactor }
  assert.equal(cropOutput(crop), 120)
  assert.equal(cropOutput({ ...crop, fertility: 0 }), 0)
  assert.throws(() => cropOutput({ ...crop, inputFactor: 2 }), RangeError)
})

test('food trade margin deducts transport and risk and can be negative', () => {
  const route = { destinationPrice: 15, originPrice: 8, transportCost: 3, riskCost: 2 }
  assert.equal(foodTradeMargin(route), 2)
  assert.equal(foodTradeMargin({ ...route, transportCost: 6 }), -1)
  assert.throws(() => foodTradeMargin({ ...route, riskCost: -1 }), RangeError)
})
