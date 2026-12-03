// SM-11 §7. Eight delegated-sovereignty dimensions, on a common scale.
import { finite, fraction, nonnegative, sameLength } from './numeric.mjs'

export function integrationDegree(delegations, weights) {
  sameLength(delegations, weights)
  if (delegations.length !== 8) throw new RangeError('eight sovereignty dimensions required')
  return finite(delegations.reduce((sum, value, i) =>
    sum + fraction(value, 'delegation') * nonnegative(weights[i], 'weight'), 0), 'integration degree')
}
