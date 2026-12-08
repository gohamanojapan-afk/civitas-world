// SM07/SM13: abstract territorial control is distinct from legal sovereignty.
// No combat implementation, forced cultural integration, or legal annexation.
import {evaluateCivilizationOccupation} from '../codex/src/authority-restoration-laws.mjs'
import {configuredSeparationHazard} from '../engine/src/models/configured-integration.mjs'
import {evaluateIntegrationDynasty} from '../codex/src/integration-dynasty.mjs'
import {selectRuntimeProposal} from '../codex/src/contract.mjs'
import {describeCivilAdministration,describeAutonomyMovements} from '../codex/src/war-civilian-governance.mjs'
import {assessTerritorialControl} from '../codex/src/governance-laws.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
import {seededScenarioDraw as draw} from './seeded-draw.mjs'
const uid=(...a)=>JSON.stringify(a)
function record(w,t,r,kind){
 const regionIds=t.regionId?[t.regionId]:[]
 const law=assessTerritorialControl({legalTitle:false,militaryControl:kind==='territory-occupied',administrativeControl:false,residentSupport:false})
 w.annualChronicle.push({...describeHistoricalEvent({eventId:uid(kind,r.id,w.year),start:w.year,end:w.year,fields:['state','politics'],regionIds,affectedRegionIds:regionIds,subjectIds:[r.ownerId,r.controllerId,t.id]}),kind,assessmentLawId:law.lawId,occupationId:r.id,warId:r.warId,legalTitleChanged:false})
}
export function validatePrototypeOccupation(w){
 const tiles=new Map(w.tiles.map(t=>[t.id,t])),states=new Map((w.entities?.nations??[]).map(n=>[n.id,n])),wars=new Map((w.entities?.wars??[]).map(r=>[r.id,r])),active=new Map(),ids=new Set()
 for(const r of w.entities?.occupations??[]){
  const t=tiles.get(r.tileId),war=wars.get(r.warId)
  if(typeof r.id!=='string'||!r.id||ids.has(r.id)||!t||!war||r.ownerId===r.controllerId||!states.has(r.ownerId)||!states.has(r.controllerId)||!war.parties.includes(r.ownerId)||!war.parties.includes(r.controllerId)||!Number.isSafeInteger(r.startYear)||r.startYear<war.startYear||r.startYear>w.year||!['active','ended'].includes(r.status))throw RangeError('invalid occupation reference')
  ids.add(r.id)
  if(r.status==='active'){
   if(active.has(t.id)||war.status!=='active'||states.get(r.ownerId).status!=='active'||states.get(r.controllerId).status!=='active'||t.legalOwnerId!==r.ownerId||t.effectiveControllerId!==r.controllerId)throw RangeError('invalid active occupation')
   active.set(t.id,r)
  }else if(!Number.isSafeInteger(r.endedYear)||r.endedYear<r.startYear||r.endedYear>w.year)throw RangeError('invalid occupation end')
 }
 for(const t of w.tiles)if(t.legalOwnerId!==t.effectiveControllerId&&states.get(t.legalOwnerId)?.structure==='local-state'&&!active.has(t.id))throw RangeError('unrecorded effective control')
 return active
}
// Only verified opposing parties in an ongoing abstract war; an occupation
// is not a conquest or a transfer of government, population, or property.
export function applyPrototypeOccupation(w,war,tile,controllerId){
 if(war.status!=='active'||!war.parties.includes(tile.legalOwnerId)||!war.parties.includes(controllerId)||tile.legalOwnerId===controllerId||tile.effectiveControllerId!==tile.legalOwnerId)throw RangeError('occupation requires active opposing states')
 const states=new Map((w.entities.nations??[]).map(n=>[n.id,n]))
 if(states.get(tile.legalOwnerId)?.status!=='active'||states.get(controllerId)?.status!=='active')throw RangeError('active states required')
 const r={id:uid('occupation',tile.id,w.year),warId:war.id,tileId:tile.id,ownerId:tile.legalOwnerId,controllerId,startYear:w.year,status:'active'}
 const rows=w.entities.occupations??=[]
 if(rows.some(x=>x.id===r.id||x.tileId===tile.id&&x.status==='active'))throw RangeError('duplicate occupation')
 rows.push(r);tile.effectiveControllerId=controllerId;record(w,tile,r,'territory-occupied')
 recordOriginalCityOccupation(w,tile,r)
 return r
}
// Abstract provisional outcome using existing fatigue differential and
// war-event scale only. No detailed battle or operational simulation.
export function considerPrototypeOccupation(w,war,a,b,ta,tb,fa,fb){
 if(Math.abs(fa-fb)<=.2)return null
 const [loser,winner,t]=fa>fb?[a,b,ta]:[b,a,tb]
 if(t.legalOwnerId!==loser.id||t.effectiveControllerId!==loser.id||draw(w.seed,w.year,war.id,'occupation-outcome')>=.05*Math.abs(fa-fb))return null
 return applyPrototypeOccupation(w,war,t,winner.id)
}
export function endPrototypeOccupations(w,war,cededTileId=null){
 const tiles=new Map(w.tiles.map(t=>[t.id,t]))
 for(const r of w.entities.occupations??[])if(r.warId===war.id&&r.status==='active'){
  const t=tiles.get(r.tileId)
  if(!t||t.legalOwnerId!==r.ownerId||t.effectiveControllerId!==r.controllerId)throw RangeError('occupation mismatch on peace')
  t.effectiveControllerId=r.ownerId;r.status='ended';r.endedYear=w.year
  record(w,t,r,'occupation-ended')
  if(r.authorityContinuity)r.authorityContinuity.occupationEndedYear=w.year
  if(r.restorationMovement?.status==='active'){const achieved=t.id!==cededTileId;r.restorationMovement.status=achieved?'objective-achieved':'objective-unresolved';r.restorationMovement.endedYear=w.year;recordRestoration(w,t,r,achieved?'occupation-restoration-achieved':'occupation-restoration-unresolved')}
 }
}

// Original-city occupation is an independently recorded continuity review,
// not an automatic change in the seat, dynasty, recognition or authority.
function recordOriginalCityOccupation(w,t,r){
 const lineage=(w.entities.civilizations??[]).find(c=>c.originTileId===t.id&&c.originalCityId)
 if(!lineage)return
 const city=(w.entities.settlements??[]).find(c=>c.id===lineage.originalCityId),authority=(w.entities.authorities??[]).find(a=>a.id===lineage.authorityId)
 if(!city||!authority)throw RangeError('missing original civilization references')
 const law=evaluateCivilizationOccupation({civilizationId:lineage.id,cityId:city.id,occupationRef:r.id,lineageRef:lineage.id,authorityInstitutionRef:authority.id,occupied:true,conditions:[{id:'verified-occupation',met:true}],hazardPerYear:0})
 if(!law.eligible||!law.effects.includes('propose-civilization-continuity-review'))throw Error('authority continuity effect')
 r.authorityContinuity={civilizationId:lineage.id,cityId:city.id,authorityId:authority.id,reviewYear:w.year,preserveLineage:true}
 const regionIds=t.regionId?[t.regionId]:[]
 w.annualChronicle.push({...describeHistoricalEvent({eventId:uid('original-city-occupied',r.id),start:w.year,end:w.year,fields:['state','politics'],regionIds,affectedRegionIds:regionIds,subjectIds:[lineage.id,city.id,authority.id,r.controllerId]}),kind:'original-city-occupied',assessmentLawId:law.lawId,occupationId:r.id,automaticAuthorityExtinction:false})
}
// Civil administration is a distinct annual state, not equivalent to military
// control. Existing institutional trust and available food are provisional
// service-capacity proxies; actual tax and judicial records are unavailable.
export function updatePrototypeOccupationAdministration(w){
 const tiles=new Map(w.tiles.map(t=>[t.id,t])),states=new Map((w.entities.nations??[]).map(n=>[n.id,n]))
 for(const r of w.entities.occupations??[])if(r.status==='active'){
  const t=tiles.get(r.tileId),p=t.annualSocial
  if(!p)continue
  const controller=states.get(r.controllerId),profiles=controller.tileIds.map(id=>tiles.get(id)?.annualSocial).filter(Boolean)
  if(!profiles.length)continue
  const capacity=profiles.reduce((sum,q)=>sum+q.government.institutionTrust,0)/profiles.length
  const prior=r.administration?.capacity??0
  const next=prior+(capacity-prior)*(-Math.expm1(-.1))
  const assessment=describeCivilAdministration({regionId:t.regionId??t.id,taxRef:r.id,justiceRef:r.id,servicesRef:r.id})
  r.administration={year:w.year,capacity:next,serviceCapacity:next*Number(!p.foodDisrupted),legalAdministration:'unassigned',taxRevenue:null,judicialCapacity:null,assessmentLawId:assessment.lawId}
  considerRestorationMovement(w,t,r,p)
 }
}

// An occupied locality may organize a civic restoration movement, distinct
// from secession from the legal owner. No military mobilization is implied.
// Rates and local grievances reuse the provisional independence model.
function considerRestorationMovement(w,t,r,p){
 if(r.restorationMovement||r.startYear>=w.year)return
 const grievance=1-r.administration.serviceCapacity
 const factors={grievance,identity:p.identity,organization:p.social[0],opportunity:.5,satisfaction:1-grievance,mediation:p.government.institutionTrust}
 const eligible=grievance>.5&&factors.organization>0
 const law=evaluateIntegrationDynasty('INDEPENDENCE-MOVEMENT',{factors,conditions:[{id:'ongoing-occupation-and-local-grievance',met:eligible}],hazardPerYear:configuredSeparationHazard({eligible,base:.06,drivers:Object.values(factors),weights:Array(6).fill(1)})})
 if(!selectRuntimeProposal({candidates:[{kind:'restoration',law,effect:'propose-independence-movement'}],years:1,uniform:draw(w.seed,w.year,t.id,'occupation-restoration')}).selected)return
 const id=uid('restoration-movement',t.id,w.year)
 const review=describeAutonomyMovements({regionId:t.regionId??t.id,autonomyRef:id,independenceRef:id,restorationRef:id})
 r.restorationMovement={id,formedYear:w.year,status:'active',objective:'restore-legal-owner-control',ownerId:r.ownerId,assessmentLawId:review.lawId}
 recordRestoration(w,t,r,'occupation-restoration-movement')
}
function recordRestoration(w,t,r,kind){
 const regionIds=t.regionId?[t.regionId]:[]
 w.annualChronicle.push({...describeHistoricalEvent({eventId:uid(kind,t.id,w.year),start:w.year,end:w.year,fields:['politics'],regionIds,affectedRegionIds:regionIds,subjectIds:[r.restorationMovement.id,r.ownerId,r.controllerId,t.id]}),kind,assessmentLawId:r.restorationMovement.assessmentLawId,occupationId:r.id,automaticSovereigntyChange:false})
}

// A liberation objective exists only if an original state's historic city
// is actually controlled by its opponent at war opening. Ordinary wars
// and ordinary occupation endings do not count as failed liberation.
export function registerPrototypeLiberationObjectives(w,war){
 if(war.status!=='active'||war.startYear!==w.year)throw RangeError('liberation objective requires new war')
 const tiles=new Map(w.tiles.map(t=>[t.id,t]))
 const objectives=[]
 for(const lineage of w.entities.civilizations??[]){
  const t=tiles.get(lineage.originTileId),state=(w.entities.nations??[]).find(n=>n.status==='active'&&n.originalCivilizationId===lineage.id&&war.parties.includes(n.id))
  if(!t||!state||!war.parties.includes(t.effectiveControllerId)||t.effectiveControllerId===state.id)continue
  objectives.push({civilizationId:lineage.id,movementId:uid('original-city-liberation',lineage.id),tileId:t.id,claimantStateId:state.id,opponentStateId:t.effectiveControllerId})
 }
 if(objectives.length)war.liberationObjectives=objectives
}
export function recordPrototypeLiberationOutcomes(w,war){
 if(war.status!=='ended'||war.endedYear!==w.year)throw RangeError('liberation outcome requires ended war')
 const tiles=new Map(w.tiles.map(t=>[t.id,t]))
 for(const o of war.liberationObjectives??[]){
  const t=tiles.get(o.tileId)
  if(!t||!war.parties.includes(o.claimantStateId)||!war.parties.includes(o.opponentStateId)||o.claimantStateId===o.opponentStateId)throw RangeError('invalid liberation objective')
  const outcome=t.effectiveControllerId===o.claimantStateId&&t.legalOwnerId===o.claimantStateId?'success':t.effectiveControllerId===o.opponentStateId&&t.legalOwnerId===o.opponentStateId?'failure':'unresolved'
  const records=w.entities.liberationRecords??=[]
  if(records.some(r=>r.warId===war.id&&r.movementId===o.movementId))throw RangeError('duplicate liberation outcome')
  records.push({warId:war.id,movementId:o.movementId,civilizationId:o.civilizationId,status:'ended',outcome,endedYear:w.year,objectiveTileId:o.tileId})
  const regionIds=t.regionId?[t.regionId]:[]
  w.annualChronicle.push({...describeHistoricalEvent({eventId:uid('liberation-outcome',war.id,o.movementId),start:w.year,end:w.year,fields:['state','politics'],regionIds,affectedRegionIds:regionIds,subjectIds:[o.civilizationId,o.claimantStateId,o.opponentStateId,t.id]}),kind:'liberation-outcome',assessmentLawId:'prototype-observed-liberation-outcome',warId:war.id,outcome,automaticAuthorityTransfer:false})
 }
}
