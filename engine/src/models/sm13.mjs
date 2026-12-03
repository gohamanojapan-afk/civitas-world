// SM-13 §11. Mobilized people are an existing portion of population.
import { count } from './numeric.mjs'

export function civilianPopulation(total, mobilized) {
  return count(count(total, 'total') - count(mobilized, 'mobilized'), 'civilian population')
}
