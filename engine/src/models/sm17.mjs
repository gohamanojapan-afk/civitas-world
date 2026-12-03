// SM-17 §19. All supplied rates use the same time unit.
import { finite, nonnegative } from './numeric.mjs'

export function culturalCapitalChange(capital, investment, decayRate, destruction) {
  return finite(nonnegative(investment, 'investment') -
    nonnegative(decayRate, 'decay rate') * nonnegative(capital, 'capital') -
    nonnegative(destruction, 'destruction'), 'cultural capital change')
}
