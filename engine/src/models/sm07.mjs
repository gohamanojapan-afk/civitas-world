// SM-07 §4. Revenues and costs use the same accounting unit and period.
import { finite, nonnegative } from './numeric.mjs'

export function stateOperatingBalance({ revenue, administration, security, services, debt }) {
  const costs = [administration, security, services, debt].map(cost => nonnegative(cost, 'cost'))
  return finite(costs.reduce((balance, cost) => balance - cost, nonnegative(revenue, 'revenue')), 'balance')
}

// SM-07 §7. Factors are measured in the model's common assessment period.
export function administrativeCapacity({ personnel, outputPerPerson, technology, efficiency, resources }) {
  const factors = [personnel, outputPerPerson, technology, efficiency, resources]
  for (const factor of factors) nonnegative(factor, 'administrative factor')
  if (factors.includes(0)) return 0
  return finite(factors.reduce((capacity, factor) => capacity * factor, 1), 'administrative capacity')
}

export function administrativeReach(travelTime, decayTime) {
  if (nonnegative(decayTime, 'decay time') === 0) throw new RangeError('decay time must be positive')
  return Math.exp(-nonnegative(travelTime, 'travel time') / decayTime)
}
