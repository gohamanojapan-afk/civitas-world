import {finite,nonnegative,fraction} from './numeric.mjs'
import {weightedMean} from './sm01.mjs'
import {constrainedIndustrialOutput} from './sm05.mjs'
// Each recipe evaluated independently against the same opening inventory; not additive.
export function productionAlternatives(recipes,inventory){
 const ids=new Set()
 return recipes.map(r=>{
 if(typeof r.id!=='string'||!r.id||ids.has(r.id))throw new RangeError('invalid recipe id');ids.add(r.id)
 const inputs=Object.entries(r.inputs).map(([id,perUnit])=>({available:Object.hasOwn(inventory,id)?inventory[id]:0,perUnit}))
 return {id:r.id,output:constrainedIndustrialOutput(r.potential,r.facility,inputs)}
 })
}
export function averageProductionCost(output,fixedCost,variableUnitCost){
 for(const v of [output,fixedCost,variableUnitCost])nonnegative(v,'cost input')
 return output===0?null:finite(fixedCost/output+variableUnitCost,'average cost')
}
// Candidate scale penalty; independent normalized pressures.
export function industrialScalePenalty(management,congestion,supply,weights){
 return weightedMean([management,congestion,supply].map(v=>fraction(v,'pressure')),weights)
}
export function industrialClusterProfile(suppliers,skills,logistics,knowledge,weights){
 const axes={suppliers,skills,logistics,knowledge}
 return {axes,score:weightedMean(Object.values(axes).map(v=>fraction(v,'axis')),weights)}
}
