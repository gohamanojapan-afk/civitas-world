// SM-13 §11. Mobilized people are an existing portion of population.
import { count } from './numeric.mjs'

export function civilianPopulation(total, mobilized) {
  return count(count(total, 'total') - count(mobilized, 'mobilized'), 'civilian population')
}

import {fraction,nonnegative,finite} from './numeric.mjs'
// §11,16: population transfers, not population creation.
export function populationTransfer(civilian,military,mobilized,released){[civilian,military,mobilized,released].forEach(v=>count(v,'population'));if(mobilized>civilian||released>military)throw new RangeError('transfer exceeds stock');return {civilian:count(civilian-mobilized+released,'civilian'),military:count(military-released+mobilized,'military')}}
// §14: diagnostic fiscal balance, integer minor units.
export function warFiscalBalance(tax,debt,aid,expense){for(const v of [tax,debt,aid,expense])if(typeof v!=='bigint'||v<0n)throw new RangeError('nonnegative bigint');return tax+debt+aid-expense}
// §22: exact solution for constant rates, normalized fatigue.
export function warFatigueAfter(current,a,b,years){fraction(current,'fatigue');nonnegative(a,'accumulation');nonnegative(b,'recovery');nonnegative(years,'years');const k=finite(a+b,'rate');return k===0?current:current+(a/k-current)*(-Math.expm1(-k*years))}
// §23: candidate weights supplied externally.
export function socialBurden(values,weights){if(values.length!==7||weights.length!==7)throw new RangeError('seven axes');weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((s,v)=>s+v,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+fraction(v,'burden')*weights[i],0)}
// §26: independent social indicators.
export function warSocialProfile(fatigue,support){return {fatigue:fraction(fatigue,'fatigue'),support:fraction(support,'support')}}
// §25: physical and economic losses are separate.
export function capitalLossProfile(physical,value){return {physical:nonnegative(physical,'physical loss'),value:nonnegative(value,'value loss')}}
