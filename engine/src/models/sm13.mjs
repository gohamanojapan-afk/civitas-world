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

// §31: exact fiscal accounting, not a ledger mutation.
export function occupationFiscalBalance(revenue,costs){if(costs.length!==4)throw new RangeError('four cost categories');for(const v of [revenue,...costs])if(typeof v!=='bigint'||v<0n)throw new RangeError('nonnegative bigint');const cost=costs.reduce((s,v)=>s+v,0n);return {cost,balance:revenue-cost}}
// §49: six independent outcome axes, no single winner flag.
export function warOutcomeProfile(values){if(values.length!==6)throw new RangeError('six axes');return values.map(v=>fraction(v,'outcome'))}
// §51: candidate recovery index; coefficients external.
export function recoveryCapacity(values,weights){if(values.length!==10||weights.length!==10)throw new RangeError('ten axes');weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((s,v)=>s+v,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+fraction(v,'resource')*weights[i],0)}
// §15: outstanding debt persists until an explicit repayment.
export function outstandingWarDebt(previous,issued,repaid){for(const v of [previous,issued,repaid])if(typeof v!=='bigint'||v<0n)throw new RangeError('nonnegative bigint');if(repaid>previous+issued)throw new RangeError('excess repayment');return previous+issued-repaid}
// §54: independent civilian civilization functions.
export function civilizationRecoveryProfile(values){if(values.length!==5)throw new RangeError('five axes');return values.map(v=>fraction(v,'function'))}
// §28: independent territorial state axes.
export function territorialStateProfile(values){if(values.length!==5)throw new RangeError('five axes');return values.map(v=>fraction(v,'state'))}

// §29: independent policy dimensions; legal and actual practice.
export function occupationPolicyProfile(legal,actual){if(legal.length!==8||actual.length!==8)throw new RangeError('eight axes');return {legal:legal.map(v=>fraction(v,'legal')),actual:actual.map(v=>fraction(v,'actual'))}}
// §32: independent resident responses, not mutually exclusive population shares.
export function residentResponseProfile(values){if(values.length!==6)throw new RangeError('six axes');return values.map(v=>fraction(v,'response'))}
// §50: candidate peace durability index, not a probability of renewed conflict.
export function peaceDurability(values,weights){if(values.length!==6||weights.length!==6)throw new RangeError('six axes');weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((s,v)=>s+v,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+weights[i]*(i===5?1-fraction(v,'grievance'):fraction(v,'factor')),0)}
// §44: descriptive historical scale, no classification threshold.
export function worldWarScale(population,economy,geography,civilization,weights){const v=[population,economy,geography,civilization];if(weights.length!==4)throw new RangeError('four weights');weights.forEach(w=>fraction(w,'weight'));if(Math.abs(weights.reduce((s,w)=>s+w,0)-1)>1e-12)throw new RangeError('weight sum');return 100*v.reduce((s,x,i)=>s+fraction(x,'share')*weights[i],0)}
// §56: historical records and later evaluations are distinct inputs.
export function historicalWarEvaluation(contemporary,later){if(contemporary.length!==6||later.length!==6)throw new RangeError('six axes');return {contemporary:warOutcomeProfile(contemporary),later:warOutcomeProfile(later)}}
