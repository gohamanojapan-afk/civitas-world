import {validatePrototypeOccupation} from './prototype-occupation.mjs'
import {seededScenarioDraw} from './seeded-draw.mjs'
import {doctrineProfile} from '../engine/src/models/sm09.mjs'
import {evaluateStateReligion} from '../codex/src/state-religion.mjs'
import {evaluatePartyFormation,evaluateRevolution} from '../codex/src/political.mjs'
import {configuredReligionFormation} from '../engine/src/models/configured-religion.mjs'
import {configuredIdeologyBirthHazard,configuredRevolutionAssessment} from '../engine/src/models/configured-ideology.mjs'
import {selectRuntimeProposal} from '../codex/src/contract.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
const uid=(kind,tile,year)=>JSON.stringify([kind,tile,year])
const record=(world,tile,kind,law,subjects,fields,extra={},index)=>{
 const eventId=uid(kind,tile.id,world.year),regionIds=tile.regionId?[tile.regionId]:[]
 if(index?index.eventIds.has(eventId):world.annualChronicle.some(e=>e.eventId===eventId))throw new RangeError('duplicate event')
 index?.eventIds.add(eventId)
 world.annualChronicle.push({...describeHistoricalEvent({eventId,start:world.year,end:world.year,fields,regionIds,affectedRegionIds:regionIds,subjectIds:subjects}),kind,assessmentLawId:law.lawId,...extra})
}
function append(world,registry,entity,index){
 const rows=world.entities[registry]??=[]
 if(index?index.byRegistry.get(registry)?.has(entity.id):rows.some(x=>x.id===entity.id))throw new RangeError('duplicate entity')
 rows.push(entity)
 if(index){if(!index.byRegistry.has(registry))index.byRegistry.set(registry,new Map());index.byRegistry.get(registry).set(entity.id,entity);if(entity.originTileId!==undefined){if(!index.origins.has(registry))index.origins.set(registry,new Set());index.origins.get(registry).add(entity.originTileId);if(registry==='religions')index.religionCounts.set(entity.originTileId,(index.religionCounts.get(entity.originTileId)??0)+1);if(registry==='parties'){index.partyCounts.set(entity.originTileId,(index.partyCounts.get(entity.originTileId)??0)+1);if(entity.status==='active'&&(entity.supporters===undefined||entity.supporters>0))index.activePartyScopes.add(JSON.stringify([entity.originTileId,entity.stateId]))}}}
}
export function createPrototypeEventIndex(world){
 const byRegistry=new Map(),origins=new Map()
 for(const registry of ['nations','governments','religions','parties']){const rows=world.entities?.[registry]??[];byRegistry.set(registry,new Map(rows.map(r=>[r.id,r])));origins.set(registry,new Set(rows.map(r=>r.originTileId).filter(x=>x!==undefined)))}
 const religionCounts=new Map();for(const r of world.entities?.religions??[])religionCounts.set(r.originTileId,(religionCounts.get(r.originTileId)??0)+1)
 const partyCounts=new Map(),activePartyScopes=new Set();for(const r of world.entities?.parties??[]){partyCounts.set(r.originTileId,(partyCounts.get(r.originTileId)??0)+1);if(r.status==='active'&&(r.supporters===undefined||r.supporters>0))activePartyScopes.add(JSON.stringify([r.originTileId,r.stateId]))}
 return {byRegistry,origins,religionCounts,partyCounts,activePartyScopes,community:new Set((world.entities?.institutions??[]).filter(x=>x.kind==='prototype-community').map(x=>x.tileId)),pending:new Map((world.stateFormationReviews??[]).filter(r=>r.status==='pending').map(r=>[r.tileId,r])),eventIds:new Set((world.annualChronicle??[]).map(e=>e.eventId))}
}
// Only the detached closing world is mutated. The annual controller persists
// it with the exact stock ledger or discards all changes on failure.
// Limited prototype: one local state per tile, religion and party formation;
// no automatic conversion, no forced revolution outcome, no conquest.
export function applyPrototypeMajorEvents(world,tile,{selected,food,residents,profile,index}){
 if(!Number.isSafeInteger(world.seed)||world.seed<0||!world.entities)throw new RangeError('prototype event seed')
 const year=world.year,id=tile.id,organization=index?index.community.has(id):(world.entities.institutions??[]).some(x=>x.tileId===id&&x.kind==='prototype-community')
 const review=selected?.review??(index?index.pending.get(id):(world.stateFormationReviews??[]).find(r=>r.tileId===id&&r.status==='pending'))
 if(review&&review.law.lawId==='WL-SM-07-STATE-FORMATION'&&review.law.eligible&&review.law.effects.includes('propose-state-formation')&&review.draw<review.probability&&review.status==='pending'&&review.year<=year&&organization&&residents>0&&food>=1&&tile.legalOwnerId===null&&tile.effectiveControllerId===null){
  const stateId=uid('nation',id,year),governmentId=uid('government',id,year)
  append(world,'nations',{id:stateId,foundingYear:year,tileIds:[id],governmentId,structure:'local-state',status:'active'},index)
  append(world,'governments',{id:governmentId,stateId,formedYear:year,regime:'unspecified',status:'active'},index)
  tile.legalOwnerId=stateId;tile.effectiveControllerId=stateId
  review.status='committed';review.committed=true;review.committedYear=year;review.stateId=stateId;index?.pending.delete(id)
  record(world,tile,'state-formed',review.law,[id,stateId,governmentId],['state','politics'],{formationCommitted:true,selectionId:review.id},index)
 }
 const candidates=[]
 const exists=registry=>index?index.origins.get(registry)?.has(id):(world.entities[registry]??[]).some(x=>x.originTileId===id)
 const spiritualDemand=1-food*.5
 const religionDrivers=[spiritualDemand,profile.social[0],profile.social[2],profile.religiousTrust,profile.authority]
 const religionCount=index?(index.religionCounts.get(id)??0):(world.entities.religions??[]).filter(r=>r.originTileId===id).length
 const religionEligible=organization&&residents>0
 const religion=evaluateStateReligion('RELIGION-BIRTH',{conditions:[{id:'local-community',met:religionEligible}],factors:Object.fromEntries(['spiritualDemand','socialExperience','knowledge','faithExchange','leadership'].map((k,i)=>[k,religionDrivers[i]])),hazardPerYear:configuredReligionFormation({eligible:religionEligible,primordial:false,base:.03/(1+religionCount),drivers:religionDrivers,coefficients:Array(5).fill(1)})})
 candidates.push({kind:'religion',law:religion})
 // Party formation is a real political organization change, not a revolution.
 // No unsupported inference that a selected revolution necessarily succeeds.
 const partyCount=index?(index.partyCounts.get(id)??0):(world.entities.parties??[]).filter(r=>r.originTileId===id).length
 const partyEligible=organization&&residents>0&&tile.legalOwnerId!==null
 const party=evaluatePartyFormation({conditions:[{id:'organized-state-community',met:partyEligible}],factors:{commonIdeas:profile.support[0],potentialSupporters:residents*profile.support[0],leadership:profile.authority,organization:profile.social[0],funding:profile.capital},hazardPerYear:configuredIdeologyBirthHazard({eligible:partyEligible,primordial:false,base:.08/(1+partyCount),knowledge:profile.social[2],communication:profile.social[0],grievance:1-food,experience:profile.authority,diversity:.5,alpha:1,beta:1,a:1,b:1,c:1})})
 candidates.push({kind:'party',law:party})
 // A selected revolution is an attempt, not success. One political event
 // competes with religion and party formation per tile/year. Prototype
 // support index 1 denotes opposition; the success mapping is provisional.
 const candidateNation=index?index.byRegistry.get('nations')?.get(tile.legalOwnerId):(world.entities.nations??[]).find(x=>x.id===tile.legalOwnerId)
 const nation=candidateNation?.status==='active'?candidateNation:null
 const candidateGovernment=index?index.byRegistry.get('governments')?.get(nation?.governmentId):(world.entities.governments??[]).find(x=>x.id===nation?.governmentId)
 const government=candidateGovernment?.status==='active'?candidateGovernment:null
 const organized=index?index.activePartyScopes.has(JSON.stringify([id,tile.legalOwnerId])):(world.entities.parties??[]).some(p=>p.originTileId===id&&p.stateId===tile.legalOwnerId&&p.status==='active'&&(p.supporters===undefined||p.supporters>0)),legitimacy=profile.government.performanceLegitimacy
 const opposition=profile.support[1],power=opposition*profile.social[0],crisis=1-food,reform=profile.government.institutionTrust
 const eligible=!!nation&&!!government&&government.formedYear<year&&organized&&residents>0
 const revolution=evaluateRevolution({conditions:[{id:'organized-opposition-and-existing-government',met:eligible}],factors:{populationSupport:opposition,organization:profile.social[0],effectivePower:power,governmentLegitimacy:legitimacy,reformPossibility:reform,socialCrisis:crisis},hazardPerYear:configuredRevolutionAssessment({eligible,support:opposition,base:.04,sensitivity:5,revolutionUtility:power+crisis*(1-reform),statusQuoUtility:legitimacy}).hazard})
 candidates.push({kind:'revolution',law:revolution})
 const selection=selectRuntimeProposal({candidates:candidates.map(c=>({...c,effect:{religion:'propose-religion-birth',party:'propose-party-formation',revolution:'propose-revolution'}[c.kind]})),years:1,uniform:seededScenarioDraw(world.seed,year,id,'major-event')})
 if(selection.selected){
  const {kind,law}=selection.selected
  const entityId=uid(kind,id,year)
  if(kind==='religion'){
   append(world,'religions',{id:entityId,originTileId:id,formedYear:year,doctrine:Array.from({length:12},(_,i)=>100*seededScenarioDraw(world.seed,year,id,'new-doctrine:'+i)),status:'active'},index)
   record(world,tile,'religion-formed',law,[id,entityId],['religion'],{automaticConversion:false},index)
  }else if(kind==='party'){
   append(world,'parties',{id:entityId,originTileId:id,stateId:tile.legalOwnerId,formedYear:year,status:'active'},index)
   record(world,tile,'party-formed',law,[id,entityId,tile.legalOwnerId],['politics'],{governmentChanged:false},index)
  }else{
   const probability=power+legitimacy>0?power/(power+legitimacy):0
   const outcomeDraw=seededScenarioDraw(world.seed,year,id,'revolution-outcome')
   const succeeded=outcomeDraw<probability
   record(world,tile,'revolution-attempt',law,[id,nation.id,government.id],['politics'],{succeeded,successProbability:probability,outcomeDraw},index)
   if(succeeded){
    const successorId=uid('government',id,year)
    government.status='ended';government.endedYear=year
    append(world,'governments',{id:successorId,stateId:nation.id,formedYear:year,regime:'unspecified',status:'active',predecessorId:government.id},index)
    nation.governmentId=successorId
    record(world,tile,'government-changed',law,[id,nation.id,government.id,successorId],['state','politics'],{predecessorId:government.id,successorId,sovereigntyChanged:false},index)
   }
  }
 }
}

// Verify only this controller's local-state records. Existing unrelated
// registries may be owned by another runtime, never rewritten here.
export function validatePrototypePoliticalState(world){
 const occupations=validatePrototypeOccupation(world)
 const entities=world.entities??{},nations=entities.nations??[],governments=entities.governments??[],tiles=new Map(world.tiles.map(t=>[t.id,t]))
 const ids=new Set()
 for(const rows of [nations,governments,entities.religions??[],entities.parties??[]])for(const r of rows){if(typeof r.id!=='string'||!r.id||ids.has(r.id))throw new RangeError('duplicate political entity');ids.add(r.id)}
 const religions=entities.religions??[],religionById=new Map(religions.map(r=>[r.id,r]))
 for(const r of religions){
  doctrineProfile(r.doctrine)
  if(!tiles.has(r.originTileId)||!Number.isSafeInteger(r.formedYear)||r.formedYear<0||r.formedYear>world.year)throw RangeError('invalid religious origin')
  if(r.parentReligionId!==undefined){const parent=religionById.get(r.parentReligionId);if(!parent||parent.formedYear>=r.formedYear)throw RangeError('invalid religious lineage')}
 }
 for(const i of entities.institutions??[])if(i.kind==='religious-organization'){
  const religion=religionById.get(i.religionId)
  if(typeof i.id!=='string'||!i.id||ids.has(i.id)||!religion||!tiles.has(i.tileId)||!Number.isSafeInteger(i.formedYear)||i.formedYear<=religion.formedYear||i.formedYear>world.year||!['active','ended'].includes(i.status))throw RangeError('invalid religious organization')
  ids.add(i.id)
 }
 const governmentById=new Map(governments.map(g=>[g.id,g])),nationById=new Map(nations.map(n=>[n.id,n])),activeGovernmentCount=new Map(),territories=new Map()
 for(const g of governments)if(g.status==='active')activeGovernmentCount.set(g.stateId,(activeGovernmentCount.get(g.stateId)??0)+1)
 for(const n of nations)if(n.structure==='local-state'){
  if(n.status==='absorbed'){const old=governmentById.get(n.governmentId);if(!old||old.status!=='ended'||!nationById.has(n.absorbedBy))throw new RangeError('invalid absorbed state');continue}
  if(!Array.isArray(n.tileIds)||!n.tileIds.length||new Set(n.tileIds).size!==n.tileIds.length||n.status!=='active')throw new RangeError('local state shape')
  territories.set(n.id,new Set(n.tileIds))
  const g=governmentById.get(n.governmentId)
  if(n.tileIds.some(id=>!tiles.has(id)||tiles.get(id).legalOwnerId!==n.id||(tiles.get(id).effectiveControllerId!==n.id&&!occupations.has(id)))||!g||g.stateId!==n.id||g.status!=='active'||activeGovernmentCount.get(n.id)!==1)throw new RangeError('inconsistent local state')
 }
 for(const g of governments)if(g.predecessorId){const p=governmentById.get(g.predecessorId);if(!p||p.stateId!==g.stateId||p.status!=='ended'||p.endedYear!==g.formedYear)throw new RangeError('inconsistent government succession')}
 for(const t of world.tiles)if(nationById.get(t.legalOwnerId)?.structure==='local-state'&&!territories.get(t.legalOwnerId)?.has(t.id))throw new RangeError('unregistered local territory')
}
