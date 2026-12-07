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
 const existingIds=new Set(Object.values(world.entities).filter(Array.isArray).flatMap(a=>a.map(e=>e.id))),religionById=new Map(religions.map(r=>[r.id,r])),institutionById=new Map(institutions.map(i=>[i.id,i])),eventIds=new Set((world.annualChronicle??[]).map(e=>e.eventId))
 const diaspora=new Set(),communityTiles=new Set(institutions.filter(i=>i.kind==='prototype-community').map(i=>i.tileId))
 for(const g of world.entities.populationGroups??[])if(g.religiousAffiliations!==undefined)for(const [id,n] of affiliationStocks(g))if(n>0&&id!==UNAFFILIATED) diaspora.add(JSON.stringify([g.tileId,id]))
 for(const p of proposals){
  if(!p||!Object.hasOwn(specs,p.kind)||!p.input)throw TypeError('religious proposal')
  const x=p.input,kind=p.kind,parentId=kind==='schism'?x.parentReligionId:x.religionId
  const p0=religionById.get(parentId),parent=p0?.status==='active'&&p0.formedYear<world.year?p0:null
  const tile=tiles.get(p.tileId)
  if(!tile||!parent)throw RangeError('religion must predate transition')
  const outside=parent.originTileId!==tile.id
  if(outside&&(kind!=='organization'||!communityTiles.has(tile.id)||!diaspora.has(JSON.stringify([tile.id,parentId]))))throw RangeError('local religious community required')
  const groupKey=outside?JSON.stringify(['diaspora',parentId,tile.id]):parentId
  const o=institutionById.get(x.organizationId),org=o?.kind==='religious-organization'&&o.religionId===parentId&&o.status==='active'&&o.formedYear<world.year?o:null
  if(kind!=='organization'&&!org)throw RangeError('existing religious organization required')
  const newId=kind==='organization'?x.organizationId:kind==='schism'?x.candidateReligionId:null
  if(newId!==null&&existingIds.has(newId))throw RangeError('religious identity already exists')
  doctrineProfile(parent.doctrine)
  const doctrine=kind==='organization'?null:doctrineProfile(x.proposedDoctrine)
  const law=specs[kind].evaluate(x)
  const candidate={...law,kind,subjectId:parentId,expectedEffect:specs[kind].effect,tileId:tile.id,newId,organizationId:x.organizationId,doctrine}
  if(!groups.has(groupKey))groups.set(groupKey,[])
  groups.get(groupKey).push(candidate)
 }
 // Select all before mutation; reject competing new identities before posting.
 const selected=[]
 for(const [id,candidates] of [...groups].sort(([a],[b])=>a<b?-1:a>b?1:0)){
  const result=selectCompetingProposal({candidates,years:1,uniform:seededScenarioDraw(world.seed,world.year,id,'religious-transition')}).selected
  if(!result)continue
  if(result.newId!==null){if(existingIds.has(result.newId))throw RangeError('duplicate selected religious identity');existingIds.add(result.newId)}
  const eventId=JSON.stringify(['religious-'+result.kind,id,world.year])
  if(eventIds.has(eventId))throw RangeError('duplicate religious event')
  eventIds.add(eventId);selected.push({...result,eventId})
 }
 for(const c of selected){
  const parent=religionById.get(c.subjectId),tile=tiles.get(c.tileId)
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

// Provisional autonomous scenario mapping. The existing religion birth base
// (.03/year) is reused as a shared local event-rate scale, not an approved
// organization/reform rate. Organization capacity uses actual believer stocks.
// Divide the local rate budget among active religions without a fixed cap.
import {religiousOrganizationCapacity,religiousReformPressure} from '../engine/src/models/sm09.mjs'
import {affiliationStocks,UNAFFILIATED} from './religious-population.mjs'
import {sm09ParameterValues} from '../engine/src/models/sm09-parameters.mjs'
const unit=v=>Math.max(0,Math.min(1,v))
export function planPrototypeReligiousTransitions(world){
 const religions=(world.entities.religions??[]).filter(r=>r.status==='active'&&r.formedYear<world.year)
 const institutions=world.entities.institutions??[],byTile=new Map(),population=new Map(),believers=new Map(),orgsByReligion=new Map(),community=new Set(),religionById=new Map(religions.map(r=>[r.id,r]))
 for(const i of institutions){if(i.kind==='prototype-community')community.add(i.tileId);if(i.kind==='religious-organization'&&i.status==='active'){const key=JSON.stringify([i.tileId,i.religionId]);if(!orgsByReligion.has(key))orgsByReligion.set(key,[]);orgsByReligion.get(key).push(i)}}
 const addLocal=(tile,id)=>{if(!byTile.has(tile))byTile.set(tile,new Set());byTile.get(tile).add(id)}
 for(const r of religions)addLocal(r.originTileId,r.id)
 for(const g of world.entities.populationGroups??[]){population.set(g.tileId,(population.get(g.tileId)??0)+g.population);for(const [id,n] of affiliationStocks(g))if(id!==UNAFFILIATED){const key=JSON.stringify([g.tileId,id]);believers.set(key,(believers.get(key)??0)+n);if(n>0&&religionById.has(id))addLocal(g.tileId,id)}}
 const proposals=[],params=sm09ParameterValues()
 for(const tile of world.tiles){
  const p=tile.annualSocial,local=byTile.get(tile.id)??new Set()
  if(!p||!(population.get(tile.id)>0)||!local.size||!community.has(tile.id))continue
  const base=.03/local.size
  for(const religionId of [...local].sort()){
   const r=religionById.get(religionId),outside=r.originTileId!==tile.id
   const common={religionId:r.id,coefficientRef:'prototype-religious-proxy-v1',conditions:[{id:'resident-community',met:true}]}
   const members=believers.get(JSON.stringify([tile.id,r.id]))??0
   if(!members)continue
   const orgs=orgsByReligion.get(JSON.stringify([tile.id,r.id]))??[]
   const org=orgs.find(i=>i.formedYear<world.year)
   if(!orgs.length){
    const values=[members/population.get(tile.id),p.authority,unit(p.capital/100),p.social[0]],exponents=[1,1,1,1]
    proposals.push({kind:'organization',tileId:tile.id,input:{...common,organizationId:JSON.stringify(outside?['religious-organization',r.id,tile.id,world.year]:['religious-organization',r.id,world.year]),communityRef:tile.id,financeRef:tile.id,values,exponents,hazardPerYear:base*religiousOrganizationCapacity(values,exponents)}})
    continue
   }
   if(!org||outside)continue
   const draw=(label)=>seededScenarioDraw(world.seed,world.year,r.id,label)
   const axis=Math.floor(draw('doctrine-axis')*12),target=100*draw('doctrine-target')
   const difference=Math.abs(target-r.doctrine[axis])/100
   const values=[difference,1-p.religiousTrust,1-p.prosperity,0,p.social[2]],weights=Array(5).fill(.2)
   const pressure=religiousReformPressure(values,weights)
   const proposedDoctrine=[...r.doctrine]
   proposedDoctrine[axis]+=pressure*(target-proposedDoctrine[axis])
   const decision={...common,organizationId:org.id,reformAssessmentRef:JSON.stringify(['reform-assessment',r.id,world.year]),proposedDoctrine}
   proposals.push({kind:'reform',tileId:tile.id,input:{...decision,values,weights,hazardPerYear:base*pressure*p.religiousTrust}})
   proposals.push({kind:'schism',tileId:tile.id,input:{...decision,parentReligionId:r.id,candidateReligionId:JSON.stringify(['religious-branch',r.id,world.year]),baseHazardPerYear:base*params.schismMultiplier*pressure,sensitivity:1,pressure,acceptance:p.religiousTrust,trust:p.religiousTrust,threshold:0,separationCost:0,schismConditionsMet:pressure>0&&difference>0}})
  }
 }
 return proposals
}
