// SM-14 §3. Returns the instantaneous change, before time integration.
import { finite, fraction, nonnegative } from './numeric.mjs'

export function politicalFrontierChange(frontier, governance, formation, recovery) {
  const f = fraction(frontier, 'frontier')
  const g = fraction(governance, 'governance')
  return finite(nonnegative(formation, 'formation') * (1 - g) * (1 - f) -
    nonnegative(recovery, 'recovery') * g * f, 'frontier change')
}

export function restartProduction(maximum, { labor, capital, material, energy, technology }) {
  const constraint = Math.min(...[labor, capital, material, energy, technology].map(x => fraction(x, 'availability')))
  return nonnegative(maximum, 'maximum production') * constraint
}
