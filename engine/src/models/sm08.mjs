// SM-08 §7. Axis values use the same 100-point scale.
import { finite, nonnegative, sameLength } from './numeric.mjs'

export function ideologicalAffinity(first, second, weights, sensitivity) {
  sameLength(first, second)
  sameLength(first, weights)
  nonnegative(sensitivity, 'sensitivity')
  const distance = Math.hypot(...first.map((value, i) => {
    const difference = finite(value, 'axis') / 100 - finite(second[i], 'axis') / 100
    return difference * Math.sqrt(nonnegative(weights[i], 'weight'))
  }))
  return sensitivity === 0 ? 100 : 100 * Math.exp(-sensitivity * distance)
}
