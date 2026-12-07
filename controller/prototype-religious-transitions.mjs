// Explicit annual proposals; no default religious rates or conversions.
// The existing detached closing world is the sole mutation target.
import {evaluateReligiousOrganization,evaluateReligiousReform,evaluateReligiousSchism} from '../codex/src/religious-formation-laws.mjs'
import {selectCompetingProposal} from '../codex/src/contract.mjs'
import {doctrineProfile} from '../engine/src/models/sm09.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
import {seededScenarioDraw} from './seeded-draw.mjs'
const specs=Object.freeze({
 organization:{evaluate:evaluateReligiousOrganization,effect:'propose-religious-organization'},
 reform:{evaluate:evaluateReligiousReform,effect:'propose-internal-reform'},
 schism:{evaluate:evaluateReligiousSchism,effect:'propose-schism'}
})
export function applyPrototypeReligiousTransitions(world,proposals){
 if(!Array.isArray(proposals))throw TypeError('religious proposals')
 if(!proposals.length)return
 const religions=world.entities.religions??[],institutions=world.entities.institutions??[],groups=new Map()
 const tiles=new Map(world.tiles.map(t=>[t.id,t]))
 const existingIds=new Set(Object.values(world.entities).filter(Array.isArray).flatMap(a=>a.map(e=>e.id)))
 for(const p of proposals){
  if(!p||!Object.hasOwn(specs,p.kind)||!p.input)throw TypeError('religious proposal')
  const x=p.input,kind=p.kind,parentId=kind==='schism'?x.parentReligionId:x.religionId
  const parent=religions.find(r=>r.id===parentId&&r.status==='active'&&r.formedYear<world.year)
  const tile=tiles.get(p.tileId)
  if(!tile||!parent||parent.originTileId!==tile.id)throw RangeError('religion must predate transition in its origin tile')
  const org=institutions.find(r=>r.id===x.organizationId&&r.kind==='religious-organization'&&r.religionId===parentId&&r.status==='active'&&r.formedYear<world.year)
  if(kind!=='organization'&&!org)throw RangeError('existing religious organization required')
  const newId=kind==='organization'?x.organizationId:kind==='schism'?x.candidateReligionId:null
  if(newId!==null&&existingIds.has(newId))throw RangeError('religious identity already exists')
  doctrineProfile(parent.doctrine)
  const doctrine=kind==='organization'?null:doctrineProfile(x.proposedDoctrine)
  const law=specs[kind].evaluate(x)
  const candidate={...law,kind,subjectId:parentId,expectedEffect:specs[kind].effect,tileId:tile.id,newId,organizationId:x.organizationId,doctrine}
  if(!groups.has(parentId))groups.set(parentId,[])
  groups.get(parentId).push(candidate)
 }
 // Select all before mutation; reject competing new identities before posting.
 const selected=[]
 for(const [id,candidates] of [...groups].sort(([a],[b])=>a<b?-1:a>b?1:0)){
  const result=selectCompetingProposal({candidates,years:1,uniform:seededScenarioDraw(world.seed,world.year,id,'religious-transition')}).selected
  if(!result)continue
  if(result.newId!==null){if(existingIds.has(result.newId))throw RangeError('duplicate selected religious identity');existingIds.add(result.newId)}
  const eventId=JSON.stringify(['religious-'+result.kind,id,world.year])
  if((world.annualChronicle??[]).some(e=>e.eventId===eventId))throw RangeError('duplicate religious event')
  selected.push({...result,eventId})
 }
 for(const c of selected){
  const parent=religions.find(r=>r.id===c.subjectId),tile=tiles.get(c.tileId)
  const subjects=[parent.id],extra={automaticConversion:false}
  if(c.kind==='organization'){
   (world.entities.institutions??=[]).push({id:c.newId,kind:'religious-organization',religionId:parent.id,tileId:tile.id,formedYear:world.year,status:'active'})
   subjects.push(c.newId)
  }else if(c.kind==='reform'){
   extra.priorDoctrine=[...parent.doctrine];extra.newDoctrine=[...c.doctrine]
   parent.doctrine=[...c.doctrine];subjects.push(c.organizationId)
  }else{
   religions.push({id:c.newId,originTileId:tile.id,formedYear:world.year,doctrine:[...c.doctrine],status:'active',parentReligionId:parent.id})
   subjects.push(c.newId,c.organizationId)
  }
  const regionIds=tile.regionId?[tile.regionId]:[]
  ;(world.annualChronicle??=[]).push({...describeHistoricalEvent({eventId:c.eventId,start:world.year,end:world.year,fields:['religion'],regionIds,affectedRegionIds:regionIds,subjectIds:subjects}),kind:'religious-'+c.kind,assessmentLawId:c.lawId,...extra})
 }
}
