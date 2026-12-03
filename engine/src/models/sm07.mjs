// SM-07 §4. Revenues and costs use the same accounting unit and period.
import { finite, nonnegative } from './numeric.mjs'

export function stateOperatingBalance({ revenue, administration, security, services, debt }) {
  const costs = [administration, security, services, debt].map(cost => nonnegative(cost, 'cost'))
  return finite(costs.reduce((balance, cost) => balance - cost, nonnegative(revenue, 'revenue')), 'balance')
}

// SM-07 §7. Factors are measured in the model's common assessment period.
export function administrativeCapacity({ personnel, outputPerPerson, technology, efficiency, resources }) {
  const factors = [personnel, outputPerPerson, technology, efficiency, resources]
  for (const factor of factors) nonnegative(factor, 'administrative factor')
  if (factors.includes(0)) return 0
  return finite(factors.reduce((capacity, factor) => capacity * factor, 1), 'administrative capacity')
}

export function administrativeReach(travelTime, decayTime) {
  if (nonnegative(decayTime, 'decay time') === 0) throw new RangeError('decay time must be positive')
  return Math.exp(-nonnegative(travelTime, 'travel time') / decayTime)
}

import {fraction} from './numeric.mjs'
import {weightedGeometricMean,hazardProbability} from './sm01.mjs'
function normalizedAxes(values,weights,n){if(values.length!==n||weights.length!==n)throw new RangeError('invalid axes');values.forEach(v=>fraction(v,'axis'));weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('weights must sum to one')}
export function stateFormationCapacity(values,weights){normalizedAxes(values,weights,6);return weightedGeometricMean(values,weights)}
export function stateFormationProbability(score,base,sensitivity,threshold,years,eligible){fraction(score,'score');fraction(threshold,'threshold');nonnegative(base,'base');nonnegative(sensitivity,'sensitivity');nonnegative(years,'years');if(typeof eligible!=='boolean')throw new RangeError('eligibility required');return eligible?hazardProbability(base/(1+Math.exp(-sensitivity*(score-threshold))),years):0}
export function administrativeDemand(population,area,complexity,coefficients,exponents){if(coefficients.length!==3||exponents.length!==2)throw new RangeError('invalid dimensions');[population,area,complexity,...coefficients,...exponents].forEach(v=>nonnegative(v,'driver'));if(exponents.includes(0))throw new RangeError('positive exponents required');return finite(coefficients[0]*population**exponents[0]+coefficients[1]*area**exponents[1]+coefficients[2]*complexity,'demand')}
export function legitimacyEvaluation(values,weights){normalizedAxes(values,weights,8);return values.reduce((s,v,i)=>s+v*weights[i],0)}
export function legitimacyAfter(current,achievement,failure,gain,loss,years){fraction(current,'legitimacy');fraction(achievement,'achievement');fraction(failure,'failure');[gain,loss,years].forEach(v=>nonnegative(v,'driver'));const a=gain*achievement,b=loss*failure,k=finite(a+b,'rate');if(k===0)return current;const w=-Math.expm1(-k*years);return current*(1-w)+a/k*w}
export function powerConcentration(powers){const total=finite(powers.reduce((s,v)=>s+nonnegative(v,'power'),0),'total');return total===0?null:powers.reduce((s,v)=>s+(v/total)**2,0)}
export function reformUtility(benefit,cost,opposition){return finite(finite(benefit,'benefit')-nonnegative(cost,'cost')-nonnegative(opposition,'opposition'),'utility')}
