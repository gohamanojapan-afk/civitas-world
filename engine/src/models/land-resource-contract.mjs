import {fraction,nonnegative,finite} from './numeric.mjs'
export function terrainLayerProfile(layers,area,tolerance){
 nonnegative(area,'area');nonnegative(tolerance,'tolerance')
 return Object.fromEntries(Object.entries(layers).map(([name,parts])=>{
 if(!Array.isArray(parts)||!parts.length)throw new RangeError('empty layer')
 const ids=new Set();let sum=0
 for(const p of parts){if(typeof p.id!=='string'||!p.id||ids.has(p.id))throw new RangeError('invalid category');ids.add(p.id);sum+=nonnegative(p.area,'area')}
 if(Math.abs(finite(sum,'layer area')-area)>tolerance)throw new RangeError('layer area mismatch')
 return [name,parts.map(p=>({id:p.id,area:p.area}))]
 }))
}
export function regionalConditionProfile(undeveloped,degraded,frontier,autonomy){
 return {undeveloped:fraction(undeveloped,'undeveloped'),degraded:fraction(degraded,'degraded'),frontier:fraction(frontier,'frontier'),autonomy:fraction(autonomy,'autonomy')}
}
export const RESOURCE_CLASSES=Object.freeze(['finiteMineral','finiteEnergy','renewableStock','naturalEnergyFlow'])
export function validateResourceClass(kind){if(!RESOURCE_CLASSES.includes(kind))throw new RangeError('unknown resource class');return kind}
export function resourceRightsProfile(rights){
 const keys=['location','territorialAuthority','depositOwner','extractionHolder','revenueHolder','exportHolder']
 return Object.fromEntries(keys.map(k=>{if(typeof rights[k]!=='string'||!rights[k].trim())throw new TypeError('missing right: '+k);return [k,rights[k]]}))
}
