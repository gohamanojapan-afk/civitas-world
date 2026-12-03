// SM-10 §1. Returns the emergence rate, without drawing an event.
import { finite, nonnegative } from './numeric.mjs'

export function notablePersonRate(population, baseRate, environment) {
  return finite(nonnegative(population, 'population') * nonnegative(baseRate, 'base rate') *
    nonnegative(environment, 'environment'), 'emergence rate')
}

import {fraction} from './numeric.mjs'
import {hazardProbability} from './sm01.mjs'
// §§3–4: independent 0–100 profiles.
export function personProfile(abilities,traits){for(const v of [abilities,traits]){if(v.length!==8)throw new RangeError('eight axes');v.forEach(x=>fraction(x/100,'axis'))}return {abilities:[...abilities],traits:[...traits]}}
function approach(current,gain,loss,years){fraction(current,'current');nonnegative(years,'years');const k=finite(gain+loss,'rate');return k===0?current:current+(gain/k-current)*(-Math.expm1(-k*years))}
// §5: exact solution under constant education, experience and loss.
export function abilityAfter(current,E,X,alpha,beta,delta,years){fraction(E,'education');fraction(X,'experience');return approach(current,finite(nonnegative(alpha,'alpha')*E+nonnegative(beta,'beta')*X,'gain'),nonnegative(delta,'loss'),years)}
// §6: reuse common hazard kernel.
export function personDeathProbability(hazard,years){return hazardProbability(hazard,years)}
// §7: perceived benefits, not omniscient world state.
export function personPolicyUtility(benefits,weights,cost,risk){if(!benefits.length||benefits.length!==weights.length)throw new RangeError('axis count');return finite(benefits.reduce((s,v,i)=>s+finite(v,'benefit')*nonnegative(weights[i],'weight'),0)-nonnegative(cost,'cost')-nonnegative(risk,'risk'),'utility')}
// §16: exact solution of dynasty memory equation.
export function dynastyMemoryAfter(current,reactivation,alpha,delta,years){fraction(reactivation,'reactivation');return approach(current,nonnegative(alpha,'alpha')*reactivation,nonnegative(delta,'delta'),years)}

// §18: resources and mobilizable fractions are separate.
export function effectivePower(resources,mobilization,weights){if(!resources.length||resources.length!==mobilization.length||resources.length!==weights.length)throw new RangeError('axis count');return finite(resources.reduce((s,v,i)=>s+nonnegative(v,'resource')*fraction(mobilization[i],'mobilization')*nonnegative(weights[i],'weight'),0),'power')}
// §24: eight axes, normalized weights supplied by succession institution.
export function successionScore(values,weights){if(values.length!==8||weights.length!==8)throw new RangeError('eight axes');values.forEach(v=>fraction(v,'score'));weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+v*weights[i],0)}
// §27: crisis hazard, not war probability.
export function successionCrisisHazard(base,drivers,coefficients){if(drivers.length!==5||coefficients.length!==5)throw new RangeError('five axes');drivers.forEach(v=>fraction(v,'driver'));coefficients.forEach(v=>nonnegative(v,'coefficient'));const z=finite(drivers.reduce((s,v,i)=>s+(i<3?1:-1)*v*coefficients[i],0),'signal');return nonnegative(base,'base')/(1+Math.exp(-z))}
// §33: constant-driver exact solution.
export function localAutonomyAfter(current,local,central,reintegration,alpha,beta,years){[local,central,reintegration].forEach(v=>fraction(v,'driver'));return approach(current,nonnegative(alpha,'alpha')*local*(1-central),nonnegative(beta,'beta')*reintegration,years)}
// §39
export function authorityAfter(current,achievement,loss,alpha,beta,years){[achievement,loss].forEach(v=>fraction(v,'driver'));return approach(current,nonnegative(alpha,'alpha')*achievement,nonnegative(beta,'beta')*loss,years)}
// §41: undefined dependency when no total activity.
export function authorityDependency(dependent,total){nonnegative(dependent,'dependent');nonnegative(total,'total');if(dependent>total)throw new RangeError('dependent exceeds total');return total===0?null:dependent/total}

// §§37–38: independent authority types and layers, normalized inputs.
export function authorityLayers(capacity,recognition,influence){for(const a of [capacity,recognition,influence]){if(a.length!==6)throw new RangeError('six authority types');a.forEach(v=>fraction(v,'authority'))}return {capacity:[...capacity],recognition:[...recognition],influence:[...influence]}}
// §42: relative shares among the six original civilizations only.
export function originalCivilizationShares(matrix){if(matrix.length!==6||matrix.some(a=>a.length!==6))throw new RangeError('six by six');matrix.forEach(a=>a.forEach(v=>fraction(v/100,'authority')));const totals=Array.from({length:6},(_,k)=>matrix.reduce((s,a)=>s+a[k],0));return matrix.map(a=>a.map((v,k)=>totals[k]===0?0:v/totals[k]))}
// §46
export function titleValue(issuer,recipient,trust,scarcity){return [issuer,recipient,trust,scarcity].reduce((p,v)=>p*fraction(v,'factor'),1)}
// §49
export function authoritySanctionEffect(authority,dependency,cooperation,legitimacy){return [authority,dependency,cooperation,legitimacy].reduce((p,v)=>p*fraction(v,'factor'),1)}
// §21: candidate exclusive divisible delegation budget; no grant decision.
export function exclusiveDelegationBudget(total,delegated){if(typeof total!=='bigint'||total<0n||delegated.some(v=>typeof v!=='bigint'||v<0n))throw new RangeError('nonnegative integer units');const used=delegated.reduce((s,v)=>s+v,0n);if(used>total)throw new RangeError('delegation exceeds budget');return {used,remaining:total-used}}
// §61: preserve signed, observer-specific historical evaluations.
export function historicalImpactProfile(values){if(values.length!==8)throw new RangeError('eight axes');values.forEach(v=>finite(v,'impact'));return [...values]}

// §§53,60: candidate weighted evaluation; no event decision.
function exileWeighted(values,weights,n){if(values.length!==n||weights.length!==n)throw new RangeError('axis count');values.forEach(v=>fraction(v,'axis'));weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+v*weights[i],0)}
export function exileDestinationScore(values,weights){return exileWeighted(values,weights,8)}
export function dynastyRestorationScore(values,weights){return exileWeighted(values,weights,6)}
// §§51,57: independently supplied retention fractions; no transfer of immovable assets.
export function exileRetainedResources(stocks,retention,movable){if(stocks.length!==retention.length||stocks.length!==movable.length)throw new RangeError('axis count');return stocks.map((v,i)=>{nonnegative(v,'stock');fraction(retention[i],'retention');if(typeof movable[i]!=='boolean')throw new TypeError('mobility flag');return movable[i]?v*retention[i]:0})}
// §54: support and autonomy are independent diagnostics.
export function exileSupportProfile(support,autonomy){if(support.length!==5)throw new RangeError('five support types');support.forEach(v=>fraction(v,'support'));return {support:[...support],autonomy:fraction(autonomy,'autonomy')}}
// §58: recognition by domain, without selecting a successor.
export function rivalAuthorityRecognition(oldAuthority,newAuthority){return authorityLayers(oldAuthority,newAuthority,Array(6).fill(0)).capacity.map((v,i)=>({old:v,exile:newAuthority[i]}))}
