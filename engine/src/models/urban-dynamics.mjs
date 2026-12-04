import {fraction,nonnegative,finite} from './numeric.mjs'
import {weightedMean} from './sm01.mjs'
export function urbanFormationHazard(axes,weights,base,slope,threshold,eligible){
 if(axes.length!==8||weights.length!==8||typeof eligible!=='boolean')throw new RangeError('invalid formation inputs')
 const u=weightedMean(axes.map(v=>fraction(v,'axis')),weights)
 nonnegative(base,'base');nonnegative(slope,'slope');fraction(threshold,'threshold')
 return eligible?base/(1+Math.exp(-slope*(u-threshold))):0
}
export function urbanPopulationTier(population,thresholds){
 nonnegative(population,'population')
 if(thresholds.length!==6||thresholds.some((v,i)=>!Number.isFinite(v)||v<=0||(i>0&&v<=thresholds[i-1])))throw new RangeError('invalid thresholds')
 return thresholds.filter(v=>population>=v).length
}
export function urbanTierAfter(current,candidate,heldYears,requiredYears){
 if(![current,candidate].every(v=>Number.isInteger(v)&&v>=0&&v<=6))throw new RangeError('invalid tier')
 nonnegative(heldYears,'held years');nonnegative(requiredYears,'required years')
 return heldYears>=requiredYears?candidate:current
}
export function urbanFunctionProfile(axes){
 const keys=['administration','commerce','industry','finance','logistics','science','religion','culture','military','tourism']
 if(axes.length!==keys.length)throw new RangeError('ten axes required')
 return Object.fromEntries(keys.map((k,i)=>[k,fraction(axes[i],k)]))
}
