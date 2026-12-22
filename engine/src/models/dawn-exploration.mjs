import {count,nonnegative} from './numeric.mjs'
export function knowledgeConfidence(age,halfLife=4){
 count(age,'age');nonnegative(halfLife,'half life');if(!halfLife)throw Error('zero half life')
 return 2**(-age/halfLife)
}
export function surveyHours(areaKm2){return Math.ceil(40+8*Math.sqrt(nonnegative(areaKm2,'area')))}
export function recallKnowledge(records,quarter,halfLife=4){
 count(quarter,'quarter');const seen=new Set()
 return records.map(r=>{if(typeof r.patchId!=='string'||seen.has(r.patchId))throw Error('duplicate knowledge');seen.add(r.patchId);count(r.observedQuarter,'observed quarter');return {...structuredClone(r),confidence:knowledgeConfidence(quarter-r.observedQuarter,halfLife)}})
}
