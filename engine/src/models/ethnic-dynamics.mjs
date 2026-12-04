import {fraction,nonnegative,finite} from './numeric.mjs'
import {weightedMean} from './sm01.mjs'
export function refugeeReceptionProfile(population,arrivals,capacities){
 nonnegative(population,'population');nonnegative(arrivals,'arrivals')
 const total=finite(population+arrivals,'total')
 return {total,shortfalls:Object.fromEntries(Object.entries(capacities).map(([k,v])=>[k,Math.max(0,total-nonnegative(v,k))]))}
}
export function marriageContactPotential(a,b,contact,compatibility){
 nonnegative(a,'a');nonnegative(b,'b');return Math.min(a,b)*fraction(contact,'contact')*fraction(compatibility,'compatibility')
}
function score(values,weights,n){if(values.length!==n||weights.length!==n)throw new RangeError('axis count');return weightedMean(values.map(v=>fraction(v,'axis')),weights)}
export function ethnicDivergenceScore(axes,weights){return score(axes,weights,6)}
export function ethnicRevivalScore(axes,weights){return score(axes,weights,7)}
