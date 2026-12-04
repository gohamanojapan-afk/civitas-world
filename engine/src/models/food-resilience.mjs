import {fraction,finite,nonnegative} from './numeric.mjs'
import {weightedGeometricMean} from './sm01.mjs'
export function temperatureSuitability(temperature,optimum,width){
 finite(temperature,'temperature');finite(optimum,'optimum');nonnegative(width,'width');if(width===0)throw new RangeError('positive width required')
 return Math.exp(-0.5*((temperature-optimum)/width)**2)
}
// Seven independent suitability axes, externally supplied weights.
export function cropSuitability(axes,weights){
 if(axes.length!==7||weights.length!==7)throw new RangeError('seven axes required')
 return weightedGeometricMean(axes.map(v=>fraction(v,'suitability')),weights)
}
export function foodSourceProfile(crops,livestock,fisheries,gathering){
 const sources={crops,livestock,fisheries,gathering}
 const total=finite(Object.values(sources).reduce((s,v)=>s+nonnegative(v,'net edible output'),0),'total')
 return {sources,total}
}
// Inputs are nonoverlapping net edible equivalents over the same period.
export function foodResilience(demand,domestic,imports,reserveRelease,alternativeSupply){
 for(const v of [demand,domestic,imports,reserveRelease,alternativeSupply])nonnegative(v,'food quantity')
 const baseline=finite(domestic+imports,'baseline'),disrupted=finite(domestic+reserveRelease+alternativeSupply,'disrupted')
 return {baseline,disrupted,baselineShortfall:Math.max(0,demand-baseline),disruptedShortfall:Math.max(0,demand-disrupted)}
}
export function farmInfrastructureProfile(seed,tools,irrigation,livestock,skills,transport,credit,landGovernance){
 return Object.fromEntries(Object.entries({seed,tools,irrigation,livestock,skills,transport,credit,landGovernance}).map(([k,v])=>[k,fraction(v,k)]))
}
