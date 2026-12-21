// Phase 3c: release only demonstrably redundant crop labor. The annual
// crop law is unchanged. A candidate area is tested using recalculated real
// water allocation before it may replace the initial farm plan.
import {farmLaborRequirement} from './prototype-household-economy.mjs'
export function validateProductiveLaborPolicy(world,policy){
 const enabled=world.prototypeProductiveLabor!==undefined
 if(policy!==undefined&&enabled!==(policy==='conservative'))throw Error('productive labor policy mismatch')
 if(enabled&&(!world.prototypeClassifiedFoodMarket?.seasonal||!world.prototypeHouseholdEconomy||world.prototypeProductiveLabor.version!==1||world.prototypeProductiveLabor.mode!=='conservative'))throw Error('invalid productive labor policy')
}
// The SM04 farm input factor is the minimum of labor, water, seed, energy,
// materials and one. For a fixed basin water allocation, reducing area down
// to the water-saturation area can preserve harvest. Round UP to a full
// existing worker area; the complete recalculated projection is authoritative.
// Rain per area and proxy river allocations are NOT treated as fixed supply.
export function conservativeCropAreaCap({input,harvest,fishing,basinAllocated,areaPerWorker}){
 const old=input.area
 if(!(old>0))return null
 if(harvest-fishing===0)return {area:0,reason:'zero-crop'}
 if(!basinAllocated||!(input.waterAvailable<input.waterDemand))return null
 const other=Math.min(1,...Object.values(input.inputs))
 if(!(other>0)||input.waterAvailable/input.waterDemand>=other)return null
 const target=Math.max(.001,input.waterAvailable/(1000*other))
 const area=Math.min(old,farmLaborRequirement(target,areaPerWorker)*areaPerWorker)
 if(farmLaborRequirement(area,areaPerWorker)>=farmLaborRequirement(old,areaPerWorker))return null
 return {area,reason:'fixed-water'}
}
export function harvestPreserved(before,after){
 return [...before.harvests].every(([id,h])=>after.harvests.has(id)&&after.harvests.get(id).amount>=h.amount&&after.harvests.get(id).fishing===h.fishing)
}
export function summarizeProductiveLabor(initial,optimized,caps,tiles,areaPerWorker){
 const rows=[]
 for(const t of tiles){
  const id=t.id,before=initial.agriculture.get(id).input.area,after=optimized.agriculture.get(id).input.area
  const freed=farmLaborRequirement(before,areaPerWorker)-farmLaborRequirement(after,areaPerWorker)
  if(freed>0)rows.push({id,referenceRegionId:t.referenceRegionId??t.regionId,reason:caps.get(id).reason,released:freed,areaBefore:before,areaAfter:after,harvestBefore:initial.harvests.get(id).amount,harvestAfter:optimized.harvests.get(id).amount})
 }
 const total=(plan)=>[...plan.harvests.values()].reduce((n,h)=>n+BigInt(h.amount),0n).toString()
 return {schema:'civitas-conservative-crop-labor-v1',releasedWorkers:rows.reduce((n,r)=>n+r.released,0),zeroCropWorkers:rows.filter(r=>r.reason==='zero-crop').reduce((n,r)=>n+r.released,0),fixedWaterWorkers:rows.filter(r=>r.reason==='fixed-water').reduce((n,r)=>n+r.released,0),releasedTiles:rows.length,harvestBefore:total(initial),harvestAfter:total(optimized),rows}
}
