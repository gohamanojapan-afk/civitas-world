import {fraction,nonnegative,finite} from './numeric.mjs'
import {weightedMean} from './sm01.mjs'
export function recoveryCapacityProfile(equipment,skills,funding,demand,supply){
 const axes={equipment,skills,funding,demand,supply}
 Object.entries(axes).forEach(([k,v])=>nonnegative(v,k))
 return {axes,capacity:Math.min(...Object.values(axes))}
}
export function industrialChangeSustained(changes,thresholds,heldYears,requiredYears){
 if(changes.length!==5||thresholds.length!==5)throw new RangeError('five axes required')
 nonnegative(heldYears,'held years');nonnegative(requiredYears,'required years')
 const meets=changes.map((v,i)=>finite(v,'change')>=finite(thresholds[i],'threshold'))
 return {meets,sustained:meets.every(Boolean)&&heldYears>=requiredYears}
}
export function economicCenterShares(outputs){
 if(!outputs.length)throw new RangeError('empty outputs')
 const total=finite(outputs.reduce((s,v)=>s+nonnegative(v,'output'),0),'total')
 return total===0?outputs.map(()=>0):outputs.map(v=>v/total)
}
// Signed diagnostic signals, not investment or employment decisions.
export function economicFeedbackSignals(demand,output,inventory,targetInventory,profit,credit){
 for(const v of [demand,output,inventory,targetInventory])nonnegative(v,'quantity')
 finite(profit,'profit');fraction(credit,'credit')
 return {demandGap:finite(demand-output,'gap'),inventoryExcess:finite(inventory-targetInventory,'excess'),profit,credit}
}
export function urbanRecoveryScore(equipment,heritage,newIndustry,transport,weights){
 return weightedMean([equipment,heritage,newIndustry,transport].map(v=>fraction(v,'axis')),weights)
}
