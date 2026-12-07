import {createHash} from 'node:crypto'
import {evaluateStateReligion} from '../codex/src/state-religion.mjs'
import {evaluatePartyFormation} from '../codex/src/political.mjs'
import {configuredReligionFormation} from '../engine/src/models/configured-religion.mjs'
import {configuredIdeologyBirthHazard} from '../engine/src/models/configured-ideology.mjs'
import {competingHazardProbabilities} from '../engine/src/models/sm01.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
const uid=(kind,tile,year)=>JSON.stringify([kind,tile,year])
const record=(world,tile,kind,law,subjects,fields,extra={})=>{
 const eventId=uid(kind,tile.id,world.year),regionIds=tile.regionId?[tile.regionId]:[]
 if(world.annualChronicle.some(e=>e.eventId===eventId))throw new RangeError('duplicate event')
 world.annualChronicle.push({...describeHistoricalEvent({eventId,start:world.year,end:world.year,fields,regionIds,affectedRegionIds:regionIds,subjectIds:subjects}),kind,assessmentLawId:law.lawId,...extra})
}
function append(world,registry,entity){
 const rows=world.entities[registry]??=[]
 if(rows.some(x=>x.id===entity.id))throw new RangeError('duplicate entity')
 rows.push(entity)
}
// Only the detached closing world is mutated. The annual controller persists
// it with the exact stock ledger or discards all changes on failure.
// Limited prototype: one local state per tile, religion and party formation;
// no automatic conversion, no forced revolution outcome, no conquest.
export function applyPrototypeMajorEvents(world,tile,{selected,food,residents,profile}){
 if(!Number.isSafeInteger(world.seed)||world.seed<0||!world.entities)throw new RangeError('prototype event seed')
 const year=world.year,id=tile.id,organization=(world.entities.institutions??[]).some(x=>x.tileId===id&&x.kind==='prototype-community')
 const review=selected?.review??(world.stateFormationReviews??[]).find(r=>r.tileId===id&&r.status==='pending')
 if(review&&review.law.lawId==='WL-SM-07-STATE-FORMATION'&&review.law.eligible&&review.law.effects.includes('propose-state-formation')&&review.draw<review.probability&&review.status==='pending'&&review.year<=year&&organization&&residents>0&&food>=1&&tile.legalOwnerId===null&&tile.effectiveControllerId===null){
  const stateId=uid('nation',id,year),governmentId=uid('government',id,year)
  append(world,'nations',{id:stateId,foundingYear:year,tileIds:[id],governmentId,structure:'local-state',status:'active'})
  append(world,'governments',{id:governmentId,stateId,formedYear:year,regime:'unspecified',status:'active'})
  tile.legalOwnerId=stateId;tile.effectiveControllerId=stateId
  review.status='committed';review.committed=true;review.committedYear=year;review.stateId=stateId
  record(world,tile,'state-formed',review.law,[id,stateId,governmentId],['state','politics'],{formationCommitted:true,selectionId:review.id})
 }
 const candidates=[]
 const exists=registry=>(world.entities[registry]??[]).some(x=>x.originTileId===id)
 const spiritualDemand=1-food*.5
 const religionDrivers=[spiritualDemand,profile.social[0],profile.social[2],profile.religiousTrust,profile.authority]
 const religionEligible=organization&&residents>0&&!exists('religions')
 const religion=evaluateStateReligion('RELIGION-BIRTH',{conditions:[{id:'local-community',met:religionEligible}],factors:Object.fromEntries(['spiritualDemand','socialExperience','knowledge','faithExchange','leadership'].map((k,i)=>[k,religionDrivers[i]])),hazardPerYear:configuredReligionFormation({eligible:religionEligible,primordial:false,base:.03,drivers:religionDrivers,coefficients:Array(5).fill(1)})})
 candidates.push({kind:'religion',law:religion})
 // Party formation is a real political organization change, not a revolution.
 // No unsupported inference that a selected revolution necessarily succeeds.
 const partyEligible=organization&&residents>0&&tile.legalOwnerId!==null&&!exists('parties')
 const party=evaluatePartyFormation({conditions:[{id:'organized-state-community',met:partyEligible}],factors:{commonIdeas:profile.support[0],potentialSupporters:residents*profile.support[0],leadership:profile.authority,organization:profile.social[0],funding:profile.capital},hazardPerYear:configuredIdeologyBirthHazard({eligible:partyEligible,primordial:false,base:.08,knowledge:profile.social[2],communication:profile.social[0],grievance:1-food,experience:profile.authority,diversity:.5,alpha:1,beta:1,a:1,b:1,c:1})})
 candidates.push({kind:'party',law:party})
 const probabilities=competingHazardProbabilities(candidates.map(x=>x.law.hazard),1).events
 let draw=createHash('sha256').update(JSON.stringify([world.seed,year,id,'major-event'])).digest().readUInt32BE(0)/4294967296
 for(let i=0;i<candidates.length;i++){
  if(draw>=probabilities[i]){draw-=probabilities[i];continue}
  const {kind,law}=candidates[i];if(!law.eligible)break
  const entityId=uid(kind,id,year)
  if(kind==='religion'){
   append(world,'religions',{id:entityId,originTileId:id,formedYear:year,doctrine:Array(12).fill(50),status:'active'})
   record(world,tile,'religion-formed',law,[id,entityId],['religion'],{automaticConversion:false})
  }else{
   append(world,'parties',{id:entityId,originTileId:id,stateId:tile.legalOwnerId,formedYear:year,status:'active'})
   record(world,tile,'party-formed',law,[id,entityId,tile.legalOwnerId],['politics'],{governmentChanged:false})
  }
  break
 }
}
