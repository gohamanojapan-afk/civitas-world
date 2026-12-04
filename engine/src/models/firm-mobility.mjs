import {finite,nonnegative,fraction} from './numeric.mjs'
import {weightedMean} from './sm01.mjs'
export function firmFormationHazard(axes,weights,base,slope,eligible){
 if(axes.length!==5||weights.length!==5||typeof eligible!=='boolean')throw new RangeError('invalid inputs')
 axes.forEach(v=>finite(v,'axis'));nonnegative(base,'base');nonnegative(slope,'slope')
 const u=weightedMean(axes.map(v=>fraction((v+1)/2,'axis')),weights)*2-1
 return eligible?base/(1+Math.exp(-slope*u)):0
}
export function assetSuccession(stock,transferred,abandoned){
 for(const v of [stock,transferred,abandoned])if(typeof v!=='bigint'||v<0n)throw new RangeError('nonnegative integer stock required')
 if(transferred+abandoned>stock)throw new RangeError('insufficient stock')
 return {transferred,abandoned,remaining:stock-transferred-abandoned}
}
export function laborMobilityUtility(wage,employment,skill,cost,weights){
 if(weights.length!==4)throw new RangeError('four weights required')
 return weightedMean([wage,employment,skill,1-fraction(cost,'cost')].map(v=>fraction(v,'axis')),weights)
}
export function classEconomicProfile(industry,income,ownership){
 return {industry:fraction(industry,'industry'),income:fraction(income,'income'),ownership:fraction(ownership,'ownership')}
}
