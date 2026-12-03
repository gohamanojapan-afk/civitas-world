import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  bottleneck,
  competingHazardProbabilities,
  decayMemory,
  eventTendency,
  hazardProbability,
  hysteresis,
  weightedGeometricMean,
  weightedMean,
} from '../src/models/sm01.mjs'

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-14, `${actual} versus ${expected}`)
}

test('SM-01-013 preserves annual probability across time steps', () => {
  const rate = -Math.log1p(-0.1)
  close(hazardProbability(rate, 1), 0.1)
  for (const steps of [4, 12, 360]) {
    const perStep = hazardProbability(rate, 1 / steps)
    close(-Math.expm1(steps * Math.log1p(-perStep)), 0.1)
  }
})

test('hazard preserves very small probabilities and handles zero exposure', () => {
  assert.equal(hazardProbability(1e-20, 1), 1e-20)
  assert.equal(hazardProbability(5, 0), 0)
  assert.equal(hazardProbability(0, 5), 0)
})

test('SM-01-014 partitions mutually exclusive outcomes and no event', () => {
  const result = competingHazardProbabilities([2, 0, 1], 0.5)
  close(result.none, Math.exp(-1.5))
  close(result.none + result.events.reduce((total, probability) => total + probability, 0), 1)
  close(result.events[0], 2 * result.events[2])
  assert.equal(result.events[1], 0)
})

test('competing hazards handle empty, zero and very large rates', () => {
  assert.deepEqual(competingHazardProbabilities([], 1), { none: 1, events: [] })
  assert.deepEqual(competingHazardProbabilities([0, 0], 4), { none: 1, events: [0, 0] })
  assert.deepEqual(competingHazardProbabilities([2], 0), { none: 1, events: [0] })
  assert.deepEqual(competingHazardProbabilities([Number.MAX_VALUE, Number.MAX_VALUE], 2), {
    none: 0,
    events: [0.5, 0.5],
  })
})

test('SM-01-018 decay composes across steps and preserves signed memory', () => {
  const rate = Math.LN2 / 10
  close(decayMemory(8, rate, 10), 4)
  close(decayMemory(decayMemory(-8, rate, 4), rate, 6), -4)
  assert.equal(decayMemory(8, 0, 10), 8)
})

test('numeric functions reject values outside their domains', () => {
  assert.throws(() => hazardProbability(-1, 1), RangeError)
  assert.throws(() => hazardProbability(1, Infinity), RangeError)
  assert.throws(() => competingHazardProbabilities([1, NaN], 1), RangeError)
  assert.throws(() => competingHazardProbabilities([], -1), RangeError)
  assert.throws(() => decayMemory(Infinity, 1, 1), RangeError)
})

test('SM-01-012 maps the threshold to one half and keeps extreme scores finite', () => {
  assert.equal(eventTendency(4, 4, 3), 0.5)
  assert.equal(eventTendency(Number.MAX_VALUE, -Number.MAX_VALUE, 0), 0.5)
  assert.equal(eventTendency(1000, 0, 1), 1)
  assert.equal(eventTendency(-1000, 0, 1), 0)
  close(eventTendency(2, 0, 1) + eventTendency(-2, 0, 1), 1)
})

test('SM-01-007: arithmetic aggregation allows compensation and normalizes weights', () => {
  close(weightedMean([0, 20], [1, 3]), 15)
  assert.equal(weightedMean([Number.MAX_VALUE, Number.MAX_VALUE], [1, 1]), Number.MAX_VALUE)
  assert.throws(() => weightedMean([1, 2], [0, 0]), RangeError)
})

test('SM-01-008: geometric aggregation distinguishes absent and unweighted factors', () => {
  close(weightedGeometricMean([4, 9], [1, 1]), 6)
  assert.equal(weightedGeometricMean([0, 9], [1, 1]), 0)
  close(weightedGeometricMean([0, 9], [0, 1]), 9)
  assert.throws(() => weightedGeometricMean([-1, 9], [1, 1]), RangeError)
})

test('SM-01-009: a missing essential input limits capacity', () => {
  assert.equal(bottleneck([12, 4, 8]), 4)
  assert.equal(bottleneck([12, 0, 8]), 0)
  assert.throws(() => bottleneck([]), RangeError)
})

test('SM-01-019: prior state matters between formation and retention thresholds', () => {
  assert.equal(hysteresis(false, 0.5, 0.8, 0.3), false)
  assert.equal(hysteresis(true, 0.5, 0.8, 0.3), true)
  assert.equal(hysteresis(false, 0.8, 0.8, 0.3), true)
  assert.equal(hysteresis(true, 0.29, 0.8, 0.3), false)
  assert.throws(() => hysteresis(true, 0.5, 0.2, 0.8), RangeError)
})
