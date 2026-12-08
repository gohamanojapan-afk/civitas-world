import {seededScenarioDraw} from './seeded-draw.mjs'
import {evaluateStateReligion} from '../codex/src/state-religion.mjs'
import {configuredStateFormation} from '../engine/src/models/configured-government.mjs'
import {selectRuntimeProposal} from '../codex/src/contract.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
// The owning Codex supplies eligibility/effects; event selection uses the
// numerical hazard and a deterministic draw, never a mandatory score cutoff.
// This limited adapter creates a selected REVIEW proposal, not sovereignty.
export function selectPrototypeStateReview({world,tile,profile,food,residents,seed,year,index}){
 const existing=index?index.pending.has(tile.id):(world.stateFormationReviews??[]).some(r=>r.tileId===tile.id&&r.status==='pending')
 if(existing)return null
 const organization=index?index.community.has(tile.id):(world.entities?.institutions??[]).some(r=>r.tileId===tile.id&&r.kind==='prototype-community')
 const required={organization,residents:residents>0,resources:food>=1}
 const conditions=[{id:'unowned-tile',met:tile.legalOwnerId===null&&tile.effectiveControllerId===null}]
 const axes=[Math.min(1,residents/100),food,profile.government.institutionTrust,1-profile.fatigue,profile.social[0],profile.government.performanceLegitimacy]
 const eligibility=Object.values(required).every(Boolean)&&conditions.every(c=>c.met)
 // Ineligible reviews always have zero hazard and cannot select an event.
 if(!eligibility)return {probability:0,review:null}
 const result=configuredStateFormation({axes,accumulatedYears:year,base:.1,sensitivity:5,years:1,eligible:eligibility})
 const factors=Object.fromEntries(['population','economy','administration','security','cohesion','legitimacy'].map((k,i)=>[k,axes[i]]))
 const law=evaluateStateReligion('STATE-FORMATION',{factors,conditions,required,route:'indigenous-unification',hazardPerYear:-Math.log1p(-result.probability)})
 const draw=seededScenarioDraw(seed,year,tile.id,law.lawId)
 const selection=selectRuntimeProposal({candidates:[{kind:'state-formation-review',law,effect:'propose-state-formation'}],years:1,uniform:draw})
 const probability=selection.probabilities.events[0]
 if(!selection.selected)return {probability,review:null}
 const eventId=JSON.stringify(['state-formation-review',tile.id,year]),regionIds=tile.regionId?[tile.regionId]:[]
 return {probability,review:{id:eventId,tileId:tile.id,status:'pending',year,law,probability,draw,committed:false},event:{...describeHistoricalEvent({eventId,start:year,end:year,fields:['politics'],regionIds,affectedRegionIds:regionIds,subjectIds:[tile.id]}),kind:'state-formation-review-selected',assessmentLawId:law.lawId,formationCommitted:false}}
}
