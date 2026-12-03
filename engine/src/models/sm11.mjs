// SM-11 §7. Eight delegated-sovereignty dimensions, on a common scale.
import { finite, fraction, nonnegative, sameLength } from './numeric.mjs'

export function integrationDegree(delegations, weights) {
  sameLength(delegations, weights)
  if (delegations.length !== 8) throw new RangeError('eight sovereignty dimensions required')
  return finite(delegations.reduce((sum, value, i) =>
    sum + fraction(value, 'delegation') * nonnegative(weights[i], 'weight'), 0), 'integration degree')
}

import {hazardProbability} from './sm01.mjs'
// §§2–3: utility and conditional joining probability.
export function integrationUtility(benefits,bWeights,costs,cWeights){sameLength(benefits,bWeights);sameLength(costs,cWeights);const sum=(v,w)=>v.reduce((s,x,i)=>s+nonnegative(x,'component')*nonnegative(w[i],'weight'),0);return finite(sum(benefits,bWeights)-sum(costs,cWeights),'utility')}
export function joiningProbability(utility,base,years,eligible){finite(utility,'utility');nonnegative(base,'base');nonnegative(years,'years');if(typeof eligible!=='boolean')throw new TypeError('eligibility');return eligible?hazardProbability(base/(1+Math.exp(-utility)),years):0}
// §6: legal and effective sovereignty remain independent.
export function sovereigntyProfile(legal,effective){if(legal.length!==8||effective.length!==8)throw new RangeError('eight axes');for(const a of [legal,effective])a.forEach(v=>fraction(v,'delegation'));return {legal:[...legal],effective:[...effective]}}
// §12: normalized component shares, including equal member share.
export function votingShares(population,economy,privilege,weights){sameLength(population,economy);sameLength(population,privilege);if(weights.length!==4)throw new RangeError('four weights');weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('weight sum');const n=population.length;const axes=[Array(n).fill(1),population,economy,privilege].map((a,k)=>{a.forEach(v=>nonnegative(v,'axis'));const t=finite(a.reduce((s,v)=>s+v,0),'total');if(t===0&&weights[k]>0)throw new RangeError('undefined weighted axis');return a.map(v=>t===0?0:v/t)});return population.map((_,i)=>axes.reduce((s,a,k)=>s+a[i]*weights[k],0))}
// §19: all components in the same currency and transaction basis.
export function transactionCost(transport,tariff,border,fx,institution){return finite([transport,tariff,border,fx,institution].reduce((s,v)=>s+nonnegative(v,'cost'),0),'total cost')}
// §26: exact constant-driver solution.
export function nationalIdentityAfter(current,contact,trust,discrimination,alpha,beta,years){[current,contact,trust,discrimination].forEach(v=>fraction(v,'axis'));nonnegative(years,'years');const g=nonnegative(alpha,'alpha')*contact*trust,l=nonnegative(beta,'beta')*discrimination,k=finite(g+l,'rate');return k===0?current:current+(g/k-current)*(-Math.expm1(-k*years))}

// §21: integer minor-unit allocation; largest remainder, stable index tie.
export function fiscalTransfers(budget,population,gaps){sameLength(population,gaps);if(typeof budget!=='bigint'||budget<0n)throw new RangeError('budget');const w=population.map((p,i)=>{if(typeof p!=='bigint'||p<0n||typeof gaps[i]!=='bigint'||gaps[i]<0n)throw new RangeError('integer population and gap units');return p*gaps[i]});const t=w.reduce((a,b)=>a+b,0n);if(t===0n)return {allocations:w,unallocated:budget};const a=w.map(v=>budget*v/t);let left=budget-a.reduce((s,v)=>s+v,0n);const order=w.map((v,i)=>({i,r:budget*v%t})).sort((a,b)=>a.r>b.r?-1:a.r<b.r?1:a.i-b.i);for(const p of order){if(left===0n)break;a[p.i]++;left--}return {allocations:a,unallocated:left}}
// §32: weighted empire score, not a classification decision.
export function empireScore(values,weights){sameLength(values,weights);weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+fraction(v,'axis')*weights[i],0)}
// §33: overlapping attributes.
export function empireAttributes(values){if(values.length!==8)throw new RangeError('eight attributes');values.forEach(v=>fraction(v,'attribute'));return [...values]}
// §37: undefined ratio at zero capacity; retain absolute demand.
export function imperialAdministrativeLoad(population,complexity,distance,capacity){sameLength(population,complexity);sameLength(population,distance);nonnegative(capacity,'capacity');const demand=finite(population.reduce((s,v,i)=>s+nonnegative(v,'population')*nonnegative(complexity[i],'complexity')*nonnegative(distance[i],'distance'),0),'demand');return {demand,ratio:capacity===0?null:finite(demand/capacity,'load')}}
// §42: movement emergence only.
export function separationMovementHazard(base,drivers,weights){if(drivers.length!==6||weights.length!==6)throw new RangeError('six axes');const z=finite(drivers.reduce((s,v,i)=>s+(i<4?1:-1)*fraction(v,'driver')*nonnegative(weights[i],'weight'),0),'signal');return nonnegative(base,'base')/(1+Math.exp(-z))}
// §50: illustrative supply coverage, not GDP.
export function postSplitSupply(domestic,trade,aid){if(!domestic.length)throw new RangeError('supply axes');fraction(trade,'trade');fraction(aid,'aid');const coverage=domestic.map(v=>fraction(v,'domestic')+(1-v)*(trade+(1-trade)*aid));return {coverage,bottleneck:Math.min(...coverage)}}
