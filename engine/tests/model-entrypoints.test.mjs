import assert from 'node:assert/strict'
import { test } from 'node:test'

import { greatCircleDistance } from '../src/models/sm02.mjs'
import { populationAfterFlows } from '../src/models/sm03.mjs'
import { agriculturalInputFactor } from '../src/models/sm04.mjs'
import { physicalUrbanCapacity } from '../src/models/sm05.mjs'
import { balanceSheetEquity } from '../src/models/sm06.mjs'
import { stateOperatingBalance } from '../src/models/sm07.mjs'
import { ideologicalAffinity } from '../src/models/sm08.mjs'
import { expectedAffiliations } from '../src/models/sm09.mjs'
import { notablePersonRate } from '../src/models/sm10.mjs'
import { integrationDegree } from '../src/models/sm11.mjs'
import { diplomaticMemoryAfter } from '../src/models/sm12.mjs'
import { civilianPopulation } from '../src/models/sm13.mjs'
import { politicalFrontierChange } from '../src/models/sm14.mjs'
import { knowledgeChange } from '../src/models/sm15.mjs'
import { seasonalTemperatureOffset } from '../src/models/sm16.mjs'
import { culturalCapitalChange } from '../src/models/sm17.mjs'
import { newsSignificance } from '../src/models/sm18.mjs'

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, `${actual} != ${expected}`)

test('SM-02: dateline proximity and antipodes', () => {
  const at = longitude => ({ latitude: 0, longitude })
  close(greatCircleDistance(at(Math.PI - 0.1), at(-Math.PI + 0.1), 1), 0.2)
  close(greatCircleDistance(at(0), at(Math.PI), 1), Math.PI)
  assert.throws(() => greatCircleDistance(at(4), at(0), 1), RangeError)
})

test('SM-03: migration cancels across connected populations', () => {
  const left = populationAfterFlows({ population: 20, births: 3, deaths: 1, arrivals: 0, departures: 4 })
  const right = populationAfterFlows({ population: 10, births: 0, deaths: 0, arrivals: 4, departures: 0 })
  assert.equal(left + right, 32)
  assert.throws(() => populationAfterFlows({ population: 0, births: 0, deaths: 1, arrivals: 0, departures: 0 }), RangeError)
})

test('SM-04: limiting input and upper bound', () => {
  assert.equal(agriculturalInputFactor({ labor: 2, water: 0.4, seed: 1, energy: 1, materials: 0.6 }), 0.4)
  assert.equal(agriculturalInputFactor({ labor: 2, water: 2, seed: 2, energy: 2, materials: 2 }), 1)
})

test('SM-05 through SM-07: capacity, accounting equity and operating balance', () => {
  assert.equal(physicalUrbanCapacity({ food: 100, housing: 140, water: 90 }), 90)
  assert.equal(balanceSheetEquity(3n, 8n), -5n)
  assert.equal(stateOperatingBalance({ revenue: 30, administration: 6, security: 7, services: 8, debt: 9 }), 0)
})

test('SM-08: affinity is symmetric and declines with distance', () => {
  close(ideologicalAffinity([100], [0], [1], 2), 100 * Math.exp(-2))
  close(ideologicalAffinity([0], [100], [1], 2), 100 * Math.exp(-2))
  assert.equal(ideologicalAffinity([50], [50], [1], 2), 100)
})

test('SM-09: affiliation changes conserve expected total, including unaffiliated', () => {
  const people = expectedAffiliations([40, 60], [[0.75, 0.25], [0.5, 0.5]])
  assert.deepEqual(people, [60, 40])
  assert.throws(() => expectedAffiliations([40], [[0.5]]), RangeError)
})

test('SM-10 through SM-13: emergence, sovereignty, memory and population', () => {
  close(notablePersonRate(100, 0.01, 0.5), 0.5)
  close(integrationDegree(Array(8).fill(0.4), Array(8).fill(1 / 8)), 0.4)
  assert.equal(diplomaticMemoryAfter(-32, 20, 40), -8)
  assert.equal(civilianPopulation(100, 12), 88)
  assert.throws(() => civilianPopulation(4, 5), RangeError)
})

test('SM-14 through SM-18: frontier, knowledge, seasonal, cultural and news calculations', () => {
  close(politicalFrontierChange(0, 0, 0.4, 1), 0.4)
  close(politicalFrontierChange(1, 1, 0.4, 1), -1)
  assert.equal(knowledgeChange({ research: 2, transfer: 1, spillover: 3, loss: 1 }), 5)
  close(seasonalTemperatureOffset(10, 0.5, 0), -10)
  close(culturalCapitalChange(40, 6, 0.1, 3), -1)
  close(newsSignificance([1, 2, 3, 4, 5, 6], [0, 0, 1, 0, 0, 0]), 3)
})
