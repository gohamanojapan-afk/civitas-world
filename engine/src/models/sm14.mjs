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

// §3 exact integration under constant governance and rates.
export function politicalFrontierAfter(frontier,governance,formation,recovery,years){fraction(frontier,'frontier');fraction(governance,'governance');const a=nonnegative(formation,'formation')*(1-governance),b=nonnegative(recovery,'recovery')*governance;nonnegative(years,'years');const k=finite(a+b,'rate');return k===0?frontier:frontier+(a/k-frontier)*(-Math.expm1(-k*years))}
// §2 independent land and economic indicators.
export function frontierProfile(values,density){if(values.length!==5)throw new RangeError('five rates');return {rates:values.map(v=>fraction(v,'rate')),density:nonnegative(density,'density')}}
// §6 independent governance dimensions.
export function frontierGovernanceProfile(values){if(values.length!==6)throw new RangeError('six axes');return values.map(v=>fraction(v,'capacity'))}
// §17 available capital stock, investment at period end.
export function abandonedCapitalAfter(capital,decay,years,investment){return finite(nonnegative(capital,'capital')*Math.exp(-nonnegative(decay,'decay')*nonnegative(years,'years'))+nonnegative(investment,'investment'),'capital')}
// §20 exact monetary balance, no ledger mutation.
export function frontierBudgetAfter(balance,revenue,expense){if(typeof balance!=='bigint'||typeof revenue!=='bigint'||typeof expense!=='bigint'||revenue<0n||expense<0n)throw new RangeError('integer monetary amounts');return balance+revenue-expense}
// §49 independent civilization functions.
export function civilizationMaintenanceProfile(values){if(values.length!==8)throw new RangeError('eight axes');return values.map(v=>fraction(v,'function'))}
