import {createHash} from 'node:crypto'
import {evaluateStateReligion} from '../codex/src/state-religion.mjs'
import {configuredStateFormation} from '../engine/src/models/configured-government.mjs'
import {competingHazardProbabilities} from '../engine/src/models/sm01.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
// The owning Codex supplies eligibility/effects; event selection uses the
// numerical hazard and a deterministic draw, never a mandatory score cutoff.
// This limited adapter creates a selected REVIEW proposal, not sovereignty.
export function selectPrototypeStateReview({world,tile,profile,food,residents,seed,year}){
 const existing=(world.stateFormationReviews??[]).some(r=>r.tileId===tile.id&&r.status==='pending')
 if(existing)return null
 const organization=(world.entities?.institutions??[]).some(r=>r.tileId===tile.id&&r.kind==='prototype-community')
 const required={organization,residents:residents>0,resources:food>=1}
 const conditions=[{id:'unowned-tile',met:tile.legalOwnerId===null&&tile.effectiveControllerId===null}]
 const axes=[Math.min(1,residents/100),food,profile.government.institutionTrust,1-profile.fatigue,profile.social[0],profile.government.performanceLegitimacy]
 const eligibility=Object.values(required).every(Boolean)&&conditions.every(c=>c.met)
 const result=configuredStateFormation({axes,accumulatedYears:year,base:.1,sensitivity:5,years:1,eligible:eligibility})
 const factors=Object.fromEntries(['population','economy','administration','security','cohesion','legitimacy'].map((k,i)=>[k,axes[i]]))
 const law=evaluateStateReligion('STATE-FORMATION',{factors,conditions,required,route:'indigenous-unification',hazardPerYear:-Math.log1p(-result.probability)})
 const probability=competingHazardProbabilities([law.hazard],1).events[0]
 const draw=createHash('sha256').update(JSON.stringify([seed,year,tile.id,law.lawId])).digest().readUInt32BE(0)/4294967296
 if(!law.eligible||draw>=probability)return {probability,review:null}
 const eventId=JSON.stringify(['state-formation-review',tile.id,year]),regionIds=tile.regionId?[tile.regionId]:[]
 return {probability,review:{id:eventId,tileId:tile.id,status:'pending',year,law,probability,draw,committed:false},event:{...describeHistoricalEvent({eventId,start:year,end:year,fields:['politics'],regionIds,affectedRegionIds:regionIds,subjectIds:[tile.id]}),kind:'state-formation-review-selected',assessmentLawId:law.lawId,formationCommitted:false}}
}
