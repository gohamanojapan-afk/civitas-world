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

// §15: directional dependence; null means no demand in that domain.
export function memberDependency(supplied,required){sameLength(supplied,required);if(supplied.length!==6)throw new RangeError('six domains');return supplied.map((v,i)=>{nonnegative(v,'supply');const d=nonnegative(required[i],'demand');if(v>d)throw new RangeError('supply exceeds demand');return d===0?null:v/d})}
// §§17,22: candidate net benefit, common monetary basis and period.
export function hegemonyNetBenefit(benefits,costs){return integrationUtility(benefits,benefits.map(()=>1),costs,costs.map(()=>1))}
export function currencyUnionNetBenefit(benefits,costs){return hegemonyNetBenefit(benefits,costs)}
// §23: candidate residual shock after nonoverlapping absorption.
export function residualRegionalShock(shock,absorptions){nonnegative(shock,'shock');if(absorptions.length!==4)throw new RangeError('four channels');const total=finite(absorptions.reduce((s,v)=>s+nonnegative(v,'absorption'),0),'absorption');return Math.max(0,shock-total)}
// §49: independent autonomy axes; inputs from sector models.
export function economicAutonomyProfile(values){if(values.length!==7)throw new RangeError('seven domains');return values.map(v=>fraction(v,'autonomy'))}
// §52: negotiated allocation shares represented by integer weights; exact conservation.
export function partitionInheritedStock(total,weights){return fiscalTransfers(total,weights,weights.map(()=>1n))}
// §58: independent legitimacy axes.
export function competingLegitimacyProfile(values){if(values.length!==6)throw new RangeError('six axes');return values.map(v=>fraction(v,'legitimacy'))}
// §65: same currency and valuation date.
export function reunificationCost(costs){if(costs.length!==5)throw new RangeError('five costs');return finite(costs.reduce((s,v)=>s+nonnegative(v,'cost'),0),'cost')}
// §69: stability index, not an event probability.
export function communityStability(values,weights){if(values.length!==7||weights.length!==7)throw new RangeError('seven axes');const z=finite(values.reduce((s,v,i)=>s+(i<4?1:-1)*fraction(v,'axis')*nonnegative(weights[i],'weight'),0),'signal');return 1/(1+Math.exp(-z))}

// §10: exclusive full-right claims; shared or partial rights need separate contracts.
export function exclusiveClaimConflicts(claims){const seen=new Map(),conflicts=[];for(const c of claims){for(const k of ['owner','right','recipient'])if(typeof c[k]!=='string'||!c[k])throw new TypeError(k);if(typeof c.exclusive!=='boolean')throw new TypeError('exclusive');const key=JSON.stringify([c.owner,c.right]);const prior=seen.get(key)||[];for(const p of prior)if(p.recipient!==c.recipient&&(p.exclusive||c.exclusive))conflicts.push([p,c]);prior.push(c);seen.set(key,prior)}return conflicts}
// §11: directed membership graph, deduplicated leaf entities.
export function uniqueMemberLeaves(root,groups){const active=new Set(),done=new Set(),leaves=new Set();function visit(id){if(typeof id!=='string'||!id)throw new TypeError('id');if(active.has(id))throw new RangeError('membership cycle');if(done.has(id))return;if(!Object.hasOwn(groups,id)){leaves.add(id);return}if(!Array.isArray(groups[id]))throw new TypeError('members');active.add(id);for(const child of groups[id])visit(child);active.delete(id);done.add(id)}visit(root);return [...leaves]}
export function aggregateMemberStock(root,groups,stocks){return uniqueMemberLeaves(root,groups).reduce((s,id)=>{if(!Object.hasOwn(stocks,id)||typeof stocks[id]!=='bigint'||stocks[id]<0n)throw new RangeError('missing or invalid stock');return s+stocks[id]},0n)}
// §§13–14: candidate weighted influence; no fixed founder advantage.
export function effectiveInfluenceShares(profiles,weights){if(weights.length!==6||!profiles.length)throw new RangeError('six axes');weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('weight sum');const scores=profiles.map(p=>{if(p.length!==6)throw new RangeError('six axes');return p.reduce((s,v,i)=>s+fraction(v,'influence')*weights[i],0)});const total=finite(scores.reduce((s,v)=>s+v,0),'total');return total===0?null:scores.map(v=>v/total)}
// §§31,74: candidate exponential memory, externally supplied half-life.
export function formerStateIdentityAfter(current,halfLife,years){fraction(current,'identity');nonnegative(halfLife,'half-life');nonnegative(years,'years');if(halfLife===0)throw new RangeError('half-life');return current*Math.exp(-Math.LN2*years/halfLife)}
