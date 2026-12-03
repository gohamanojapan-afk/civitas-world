// SM-09 §10. Include nonaffiliation as a state. This produces expected counts.
import { finite, fraction, nonnegative, sameLength } from './numeric.mjs'

export function expectedAffiliations(population, transitionRows) {
  sameLength(population, transitionRows)
  const result = population.map(() => 0)
  for (let i = 0; i < population.length; i++) {
    const people = nonnegative(population[i], 'population')
    const row = transitionRows[i]
    sameLength(population, row)
    const total = row.reduce((sum, probability) => sum + fraction(probability, 'probability'), 0)
    if (Math.abs(total - 1) > 1e-12) throw new RangeError('transition row must sum to one')
    for (let j = 0; j < result.length; j++) {
      result[j] = finite(result[j] + people * (row[j] / total), 'expected population')
    }
  }
  return result
}
