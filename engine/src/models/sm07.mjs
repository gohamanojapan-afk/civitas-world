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

export function centralizationUtility(coordination,distance,administration,resistance){return finite(nonnegative(coordination,'benefit')-nonnegative(distance,'distance cost')-nonnegative(administration,'administration cost')-nonnegative(resistance,'resistance cost'),'utility')}
export function decentralizationUtility(adaptation,support,fragmentation,duplication){return finite(nonnegative(adaptation,'adaptation')+nonnegative(support,'support')-nonnegative(fragmentation,'fragmentation')-nonnegative(duplication,'duplication'),'utility')}
export function separationHazard(base,sensitivity,separate,stay){nonnegative(base,'base');nonnegative(sensitivity,'sensitivity');finite(separate,'separate');finite(stay,'stay');return sensitivity===0?base/2:base/(1+Math.exp(-sensitivity*(separate-stay)))}
export function policyUtility(benefits,weights,cost,risk){if(!benefits.length||benefits.length!==weights.length)throw new RangeError('invalid axes');return finite(benefits.reduce((s,v,i)=>s+finite(v,'benefit')*nonnegative(weights[i],'weight'),0)-nonnegative(cost,'cost')-nonnegative(risk,'risk'),'utility')}
export function politicalMobilization(values,exponents){if(values.length!==4||exponents.length!==4)throw new RangeError('four axes required');values.forEach(v=>fraction(v,'axis'));exponents.forEach(v=>nonnegative(v,'exponent'));return values.reduce((s,v,i)=>s*v**exponents[i],1)}
export function autonomyProfile(legal,effective){if(legal.length!==5||effective.length!==5)throw new RangeError('five autonomy axes required');legal.forEach(v=>fraction(v,'legal'));effective.forEach(v=>fraction(v,'effective'));return {legal:[...legal],effective:[...effective]}}

// §8 illustrative cooperative reach, not allocation of sovereignty.
export function cooperativeAdministration(central,local){fraction(central,'central');fraction(local,'local');return 1-(1-central)*(1-local)}
// §§6,13,24: independent axes, no implicit aggregation.
export function governanceProfile(values){if(values.length!==6)throw new RangeError('six axes required');values.forEach(v=>fraction(v,'axis'));return [...values]}
export function politicalGrievanceProfile(values){if(values.length!==8)throw new RangeError('eight axes required');values.forEach(v=>fraction(v,'axis'));return [...values]}
// §23 candidate resource bottleneck, all ratios supplied externally.
export function policyImplementation(budget,personnel,materials,administration){return Math.min(...[budget,personnel,materials,administration].map(v=>fraction(v,'fulfilment')))}
// §26 independent function dynamics; no collapse event.
export function stateFunctionTrajectory(functions,years){nonnegative(years,'years');return functions.map(({current,target,halfLife})=>{fraction(current,'current');fraction(target,'target');if(nonnegative(halfLife,'half life')===0)throw new RangeError('positive half life required');return current+(target-current)*(-Math.expm1(-Math.LN2*years/halfLife))})}
