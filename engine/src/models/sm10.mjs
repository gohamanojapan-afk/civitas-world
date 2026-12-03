// SM-10 §1. Returns the emergence rate, without drawing an event.
import { finite, nonnegative } from './numeric.mjs'

export function notablePersonRate(population, baseRate, environment) {
  return finite(nonnegative(population, 'population') * nonnegative(baseRate, 'base rate') *
    nonnegative(environment, 'environment'), 'emergence rate')
}
