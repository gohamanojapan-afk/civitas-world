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

export const AUTOMATIC_SECULARIZATION = 0
// §30 and §40: weights are externally supplied, not embedded defaults.
function weightedAxes(values,weights,n){if(values.length!==n||weights.length!==n)throw new RangeError('axis count');values.forEach(v=>fraction(v,'axis'));weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+v*weights[i],0)}
export function religiousAuthority(values,weights){return weightedAxes(values,weights,8)}
export function religionSurvival(values,weights){return weightedAxes(values,weights,5)}
// §25: legal and effective policy remain independent.
export function religiousPolicyProfile(legal,effective){if(legal.length!==6||effective.length!==6)throw new RangeError('six axes');[...legal,...effective].forEach(v=>fraction(v,'policy'));return {legal:[...legal],effective:[...effective]}}
// §33: expected demand, before capacity constraints.
export function pilgrimageDemand(population,participation,cost,beta,attraction,access){nonnegative(population,'population');fraction(participation,'participation');nonnegative(cost,'cost');nonnegative(beta,'beta');fraction(attraction,'attraction');fraction(access,'access');return finite(population*participation*Math.exp(-beta*cost)*attraction*access,'demand')}
export function feasiblePilgrimage(demand,transport,lodging,funding,entry){return Math.min(...[demand,transport,lodging,funding,entry].map(v=>nonnegative(v,'capacity')))}
// §44: constant-target adjustment; no automatic secularization.
export function faithStrengthAfter(current,target,halfLife,years){fraction(current,'current');fraction(target,'target');nonnegative(years,'years');if(nonnegative(halfLife,'half life')===0)throw new RangeError('positive half life');return current+(target-current)*(-Math.expm1(-Math.LN2*years/halfLife))}
