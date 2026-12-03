import assert from 'node:assert/strict'
import { test } from 'node:test'
import { roadTravelTime, sphericalTileArea } from '../src/models/sm02.mjs'
import { grainDemand, reserveTarget, storedFoodRemaining } from '../src/models/sm04.mjs'
import { effectiveFacilityCapacity } from '../src/models/sm05.mjs'
import { debtRatioAfterPeriod } from '../src/models/sm06.mjs'
import { administrativeReach } from '../src/models/sm07.mjs'
import { importDependence } from '../src/models/sm12.mjs'
import { restartProduction } from '../src/models/sm14.mjs'
import { knowledgeTransfer } from '../src/models/sm15.mjs'
import { watershedWaterChange } from '../src/models/sm16.mjs'

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-12, `${actual} versus ${expected}`)
}

test('spherical tiles cover the globe and traffic has a free-flow baseline', () => {
  close(sphericalTileArea(-Math.PI / 2, Math.PI / 2, 2 * Math.PI, 1), 4 * Math.PI)
  assert.equal(sphericalTileArea(0, 0, 2, Number.MAX_VALUE), 0)
  close(roadTravelTime(20, 0, 100, 0.15, 4), 20)
  close(roadTravelTime(20, 100, 100, 0.15, 4), 23)
  assert.throws(() => roadTravelTime(20, 1, 0, 0.15, 4), RangeError)
})

test('food inventory policy, physical decay and demand are separate calculations', () => {
  assert.equal(reserveTarget(600, 2), 1200)
  close(storedFoodRemaining(100, Math.LN2, 2), 25)
  close(grainDemand(100, 4, 1, 0.5), 50)
  assert.throws(() => grainDemand(100, 0, 1, 0.5), RangeError)
})

test('facility, debt and reach use different scales and boundaries', () => {
  assert.equal(effectiveFacilityCapacity(100, 0.5, 0.8, 0.75), 30)
  close(debtRatioAfterPeriod(0.8, 0.05, 0.05, 0.1), 0.7)
  assert.throws(() => debtRatioAfterPeriod(0.8, 0.05, -1, 0.1), RangeError)
  close(administrativeReach(0, 10), 1)
  close(administrativeReach(10, 10), Math.exp(-1))
})

test('dependency, production, knowledge and water flows respect their directions', () => {
  close(importDependence(20, 60, 40), 0.2)
  assert.equal(importDependence(0, 0, 0), 0)
  assert.throws(() => importDependence(41, 60, 40), RangeError)
  assert.equal(restartProduction(80, { labor: 1, capital: 0.5, material: 1, energy: 1, technology: 0.25 }), 20)
  assert.equal(knowledgeTransfer(10, 2, 0.5, 0.5, 1), 2)
  assert.equal(knowledgeTransfer(2, 10, 0.5, 0.5, 1), 0)
  assert.equal(watershedWaterChange({ precipitation: 6, inflow: 4, outflow: 3, evaporation: 1, consumption: 2 }), 4)
})
