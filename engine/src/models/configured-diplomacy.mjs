import {sm12ParameterValues} from './sm12-parameters.mjs'
import {commonThreat,diplomaticMemoryAccumulation,diplomaticRelationAfter} from './sm12.mjs'
import {fraction,finite,nonnegative} from './numeric.mjs'
// SM12 §§5–8,66: keep gratitude and grievance as separate memories.
export function configuredDiplomaticMemories(input,overrides={}){
 const p=sm12ParameterValues(overrides)
 const result={}
 for(const kind of ['grievance','gratitude']){
  const item=input[kind]
  if(!['minor','major'].includes(item.severityClass))throw new RangeError('explicit memory severity class required')
  const halfLife=item.severityClass==='minor'?p.minorMemoryHalfLife:p.majorMemoryHalfLife
  result[kind]=diplomaticMemoryAccumulation(item.current,item.severity,item.association,Math.LN2/halfLife,input.years)
 }
 return result
}
// SM12 §§11–18,31,66: source multipliers scale separate inputs to
// a caller-supplied structural target. No invented weights or dependence sign.
export function configuredDiplomaticDrivers(input,overrides={}){
 const p=sm12ParameterValues(overrides)
 const signed=(v,k)=>{finite(v,k);if(Math.abs(v)>1)throw new RangeError(k);return v}
 return {commonThreat:finite(commonThreat(input.threatsA,input.threatsB)*p.commonThreatMultiplier,'threat signal'),ideology:finite(signed(input.ideology,'ideology')*p.ideologyMultiplier,'ideology signal'),religion:finite(signed(input.religion,'religion')*p.religionMultiplier,'religion signal'),economicDependency:finite(signed(input.economicDependency,'dependency')*p.economicDependencyMultiplier,'dependency signal'),grievance:-fraction(input.grievance,'grievance')*p.grievanceMultiplier,gratitude:fraction(input.gratitude,'gratitude')*p.gratitudeMultiplier}
}
// Explicit policy maps scaled drivers to bounded target; weights are not
// prescribed in SM12. Events and treaties remain separate law-layer outputs.
export function configuredDiplomaticProjection(input,overrides={}){
 const p=sm12ParameterValues(overrides),drivers=configuredDiplomaticDrivers(input.drivers,overrides)
 const weights=input.weights
 if(!weights||Object.keys(weights).length!==Object.keys(drivers).length||Object.keys(drivers).some(k=>!Object.hasOwn(weights,k)))throw new RangeError('all driver weights required')
 const signal=finite(Object.entries(drivers).reduce((s,[k,v])=>s+v*nonnegative(weights[k],k),finite(input.baseline,'baseline')),'structural target')
 const target=Math.max(input.min,Math.min(input.max,signal))
 return {drivers,target,value:diplomaticRelationAfter(input.current,target,p.relationRate,input.eventRate,input.years,input.min,input.max)}
}
