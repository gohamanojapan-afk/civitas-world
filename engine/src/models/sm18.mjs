// SM-18 §4. Six event dimensions with caller-supplied weights.
import { finite, nonnegative, sameLength } from './numeric.mjs'

export function newsSignificance(dimensions, weights) {
  sameLength(dimensions, weights)
  if (dimensions.length !== 6) throw new RangeError('six news dimensions required')
  return finite(dimensions.reduce((score, value, i) =>
    score + nonnegative(value, 'dimension') * nonnegative(weights[i], 'weight'), 0), 'news score')
}
