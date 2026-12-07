// SM05 §§1–7,11–12. A settlement's residents are a subset of the tile's
// existing population, never extra population. The primitive scenario uses
// one local center per tile and a provisional half-resident allocation.
import {urbanFormationHazard,urbanFunctionProfile} from '../engine/src/models/urban-dynamics.mjs'
import {configuredUrbanPopulationTier} from '../engine/src/models/configured-industrial-history.mjs'
import {configuredUrbanTier,configuredUrbanProductivityFactors} from '../engine/src/models/configured-industry.mjs'
import {physicalUrbanCapacity} from '../engine/src/models/sm05.mjs'
import {sm05ParameterValues} from '../engine/src/models/sm05-parameters.mjs'
import {evaluateCityFormation,evaluateUrbanHierarchy} from '../codex/src/urban-transition-laws.mjs'
import {selectRuntimeProposal} from '../codex/src/contract.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
import {seededScenarioDraw as draw} from './seeded-draw.mjs'
const weights=[.20,.15,.15,.15,.10,.10,.05,.10],levels=['settlement','village','town','small-town','small-city','medium-city','large-city']
const bounded=x=>Math.max(0,Math.min(1,x))
const active=s=>!['ended','abandoned','destroyed'].includes(s.status)
export function validatePrototypeSettlements(world,population){
 if(!world.prototypeSettlementDevelopment)return
 const tiles=new Map(world.tiles.map(t=>[t.id,t])),ids=new Set(),totals=new Map(),local=new Set()
 for(const s of world.entities?.settlements??[]){
  if(typeof s.id!=='string'||!s.id||ids.has(s.id)||!tiles.has(s.tileId))throw RangeError('settlement identity')
  ids.add(s.id);const t=tiles.get(s.tileId)
  if(!t.settlementIds?.includes(s.id))throw RangeError('settlement tile reference')
  if(!active(s))continue
  if(local.has(t.id))throw RangeError('duplicate local center');local.add(t.id)
  if(s.population===undefined){if(s.permanentOrigin&&world.year===0)continue;throw RangeError('missing settlement population')}
  if(!Number.isSafeInteger(s.population)||s.population<0||!Number.isSafeInteger(s.stage)||s.stage<0||s.stage>6||s.level!==levels[s.stage]||!Number.isSafeInteger(s.candidateStage)||s.candidateStage<0||s.candidateStage>6||!Number.isSafeInteger(s.heldYears)||s.heldYears<0)throw RangeError('settlement population or hierarchy')
  totals.set(t.id,(totals.get(t.id)??0)+s.population)
 }
 for(const [id,n] of totals)if(n>(population.get(id)??0))throw RangeError('settlement residents exceed tile population')
}
export function applyPrototypeSettlements(world,proposals,population){
 if(!world.prototypeSettlementDevelopment)return
 const rows=world.entities.settlements??=[],by=new Map(rows.filter(active).map(s=>[s.tileId,s])),tileById=new Map(world.tiles.map(t=>[t.id,t])),params=sm05ParameterValues()
 const connected=new Set();for(const t of world.tiles)if(t.neighbors.some(id=>tileById.has(id)))connected.add(t.id)
 const event=(t,s,kind,law,extra={})=>{const eventId=JSON.stringify([kind,s.id,world.year]),regionIds=t.regionId?[t.regionId]:[];world.annualChronicle.push({...describeHistoricalEvent({eventId,start:world.year,end:world.year,fields:['economy','population'],regionIds,affectedRegionIds:regionIds,subjectIds:[t.id,s.id]}),kind,assessmentLawId:law.lawId,...extra})}
 for(const {id,projection,consumption} of proposals){
  const t=tileById.get(id),p=t.annualSocial,n=population.get(id);if(!p||n===undefined)continue
  const food=projection.demand===0?1:bounded(consumption.consumed/projection.demand),transport=connected.has(id)?1:0
  const capacity={food:projection.capacity,housing:Math.max(1,t.historicalLandKm2*100),water:Math.max(0,n*projection.water)}
  const physical=physicalUrbanCapacity(capacity),axes=[food,bounded(n/1000),transport,bounded(p.capital/100),projection.water,p.government.institutionTrust,p.culture,t.technologyAdoption?.tool??0]
  const residents=Math.floor(n*.5),eligible=residents>0&&physical>=residents&&food>=1
  let s=by.get(id)
  if(!s){
   const candidateCityId=JSON.stringify(['settlement',id,world.year]),hazard=urbanFormationHazard(axes,weights,.06,5,.5,eligible)
   const law=evaluateCityFormation({candidateCityId,locationId:id,populationRef:id,assessmentRef:candidateCityId,coefficientRef:'SM05-prototype-v1',population:residents,capacity,attraction:[food,transport,p.culture,p.government.institutionTrust,1-food,0],weights:Array(6).fill(1/6),conditions:[{id:'available-local-center',met:true}],conditionsMet:eligible,hazardPerYear:hazard})
   if(!selectRuntimeProposal({candidates:[{kind:'settlement',law,effect:'propose-city-formation'}],years:1,uniform:draw(world.seed,world.year,id,'settlement')}).selected)continue
   s={id:candidateCityId,tileId:id,formedYear:world.year,status:'active',stage:0,level:levels[0],candidateStage:0,heldYears:0,population:residents}
   rows.push(s);t.settlementIds=[...(t.settlementIds??[]),s.id];by.set(id,s);event(t,s,'settlement-formed',law)
  }
  // Existing original cities retain their ID and name. Population allocation
  // follows SM03 closing stocks; shortage cannot erase or create people.
  s.population=residents
  if(s.stage===undefined){s.stage=0;s.level=levels[0];s.candidateStage=0;s.heldYears=0}
  const candidate=configuredUrbanPopulationTier(residents),held=candidate===s.candidateStage?s.heldYears+1:1
  s.candidateStage=candidate;s.heldYears=held
  const next=configuredUrbanTier(s.stage,candidate,held)
  if(next!==s.stage){
   const law=evaluateUrbanHierarchy({cityId:s.id,assessmentRef:JSON.stringify([s.id,world.year]),coefficientRef:'SM05-prototype-v1',currentLevel:levels[s.stage],candidateLevel:levels[next],capacity,population:residents,referencePopulation:100,infrastructureCapacity:Math.max(1,capacity.housing),agglomerationCoefficient:params.agglomeration,congestionCoefficient:params.congestion,approved:true,conditions:[{id:'persistent-population-classification',met:true}],hazardPerYear:0})
   if(law.eligible&&law.effects.includes('propose-urban-hierarchy-change')){const prior=s.stage;s.stage=next;s.level=levels[next];event(t,s,'settlement-tier-changed',law,{priorStage:prior,stage:next})}
  }
  s.capacity=physical;s.productivity=configuredUrbanProductivityFactors({population:residents,referencePopulation:100,infrastructureCapacity:Math.max(1,capacity.housing)})
  s.functions=urbanFunctionProfile([p.government.institutionTrust,transport,bounded(p.capital/100),p.currencyTrust,transport,t.technologyAdoption?.tool??0,p.faith,p.culture,1-p.fatigue,0])
 }
 validatePrototypeSettlements(world,population)
}
