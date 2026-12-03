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

import {stateFormationCapacity} from './sm07.mjs'
// §12 civilian organization capacity, exact constant-rate integration.
export function communityOrganizationAfter(current,resources,a,b,years){fraction(current,'organization');fraction(resources,'resources');const gain=nonnegative(a,'gain')*resources,loss=nonnegative(b,'loss');nonnegative(years,'years');const k=finite(gain+loss,'rate');return k===0?current:current+(gain/k-current)*(-Math.expm1(-k*years))}
// §24 seven evaluation dimensions, externally supplied candidate weights.
export function residentEvaluation(values,weights){if(values.length!==7||weights.length!==7)throw new RangeError('seven axes');weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((s,v)=>s+v,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+fraction(v,'evaluation')*weights[i],0)}
// §25 primary support shares include neutral and indifferent residents.
export function primarySupportAfter(current,target,gamma){fraction(gamma,'adjustment');if(!current.length||current.length!==target.length)throw new RangeError('aligned categories');for(const a of [current,target]){a.forEach(v=>fraction(v,'share'));if(Math.abs(a.reduce((s,v)=>s+v,0)-1)>1e-12)throw new RangeError('share sum')}return current.map((v,i)=>(1-gamma)*v+gamma*target[i])}
// §30 economic dependency does not determine political autonomy.
export function communityAidDependency(external,total,autonomy){nonnegative(external,'external');nonnegative(total,'total');fraction(autonomy,'autonomy');if(external>total)throw new RangeError('external exceeds total');return {dependency:total===0?null:external/total,autonomy}}
// §33 reuse SM07 rather than duplicate state formation criteria.
export function communityStateCapacity(values,weights){return stateFormationCapacity(values,weights)}
// §36 administrative demand and remaining resources in matching units.
export function domesticAdministrationBalance(demands,available){nonnegative(available,'available');const demand=finite(demands.reduce((s,v)=>s+nonnegative(v,'demand'),0),'total demand');return {demand,burden:available===0?null:demand/available,unmet:Math.max(0,demand-available),remaining:Math.max(0,available-demand)}}

import {proportionalIntegerAllocation} from './sm08.mjs'
// §5–7 exclusive area shares, independent from overlapping service capacity.
export function exclusiveAreaBalance(shares){shares.forEach(v=>fraction(v,'area share'));const total=shares.reduce((s,v)=>s+v,0);if(total>1+1e-12)throw new RangeError('area overallocated');return {allocated:Math.min(1,total),vacant:Math.max(0,1-total)}}
// §16 independent asset rights and operation, no automatic transfer.
export function assetRightsProfile(owner,manager,user,operation){for(const id of [owner,manager,user])if(id!==null&&(typeof id!=='string'||!id.trim()))throw new RangeError('invalid identity');return {owner,manager,user,operation:fraction(operation,'operation')}}
// §23–25 primary population allocation; secondary sympathies excluded.
export function primarySupportPopulation(total,shares){primarySupportAfter(shares,shares,0);return proportionalIntegerAllocation(total,shares)}
// §39 candidate reintegration assessment, not a decision.
export function reintegrationEvaluation(values,weights){if(values.length!==6||weights.length!==6)throw new RangeError('six axes');weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((s,v)=>s+v,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+fraction(v,'evaluation')*weights[i],0)}
// §47 independent rights, no implication of sovereignty.
export function resourceRightsProfile(values){if(values.length!==5)throw new RangeError('five rights');for(const id of values)if(id!==null&&(typeof id!=='string'||!id.trim()))throw new RangeError('invalid identity');return [...values]}
