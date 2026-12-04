import {finite,nonnegative,fraction} from './numeric.mjs'
import {weightedMean} from './sm01.mjs'
export function marketFormationScore(access,demand,exchange,weights){
 return weightedMean([access,demand,exchange].map(v=>fraction(v,'axis')),weights)
}
export function substituteDemand(total,utilities){
 nonnegative(total,'demand');if(!utilities.length)throw new RangeError('empty alternatives')
 const valid=utilities.filter(v=>v!==null).map(v=>finite(v,'utility'))
 if(!valid.length)return {allocated:utilities.map(()=>0),unmet:total}
 const max=Math.max(...valid),w=utilities.map(v=>v===null?0:Math.exp(v-max)),sum=w.reduce((a,b)=>a+b,0)
 return {allocated:w.map(v=>total*(v/sum)),unmet:0}
}
export function supplyRecovery(demand,domestic,alternative,reserves){
 for(const v of [demand,domestic,alternative,reserves])nonnegative(v,'quantity')
 const supply=finite(domestic+alternative+reserves,'supply')
 return {supply,shortfall:Math.max(0,demand-supply)}
}
export function economicAutonomyProfile(food,energy,industry,finance,technology){
 return Object.fromEntries(Object.entries({food,energy,industry,finance,technology}).map(([k,v])=>[k,fraction(v,k)]))
}
