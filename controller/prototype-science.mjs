// SM15 local knowledge, practical discovery and diffusion. Fixed candidate
// categories are a minimal prototype, not pre-existing practical inventions.
// Opening neighbor state alone can transmit knowledge; no instant cascades.
import {configuredResearchProjection,configuredScienceAdoption} from '../engine/src/models/configured-science.mjs'
import {knowledgeChange,knowledgeTransfer,discoveryProbability,applicationReadiness,retainedKnowledge,technologyLayers} from '../engine/src/models/sm15.mjs'
import {proposePracticalTechnology,proposeKnowledgeTransfer,validateTechnologyAdoption} from '../codex/src/science-technology.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
import {seededScenarioDraw as draw} from './seeded-draw.mjs'
const catalog=['irrigation','craft-tools','roadcraft']
const unit=x=>Math.max(0,Math.min(1,x))
export function prototypeTechnologyEffect(tile,id){return tile.science?.technologies?.[id]?.adoption??0}
export function validatePrototypeScience(world){
 if(!world.prototypeScience)return
 const ids=new Set((world.entities.technologies??[]).map(t=>t.id))
 for(const t of world.tiles){
  const s=t.science;if(!s||!Number.isFinite(s.knowledge)||s.knowledge<0||!s.technologies||Array.isArray(s.technologies))throw Error('invalid science state')
  for(const [id,v] of Object.entries(s.technologies)){if(!catalog.includes(id)||!ids.has(id)||!Number.isSafeInteger(v.knownYear)||v.knownYear<1||v.knownYear>world.year)throw Error('invalid technology identity');technologyLayers(v.knowledge,v.application,v.production,v.adoption);if(v.adoption>v.production||v.production>v.application)throw Error('technology capacity exceeded')}
 }
}
export function applyPrototypeScience(opening,closing,population){
 if(!opening.prototypeScience)return
 const old=new Map(opening.tiles.map(t=>[t.id,t])),known=new Set((closing.entities.technologies??[]).map(t=>t.id)),wars=new Set((opening.entities.wars??[]).filter(w=>w.status==='active').flatMap(w=>w.parties))
 const event=(t,id,kind,law,extra)=>{const eventId=JSON.stringify([kind,t.id,id,closing.year]),regionIds=t.regionId?[t.regionId]:[];closing.annualChronicle.push({...describeHistoricalEvent({eventId,start:closing.year,end:closing.year,fields:['science'],regionIds,affectedRegionIds:regionIds,subjectIds:[t.id,id]}),kind,assessmentLawId:law.lawId,...extra})}
 for(const t of closing.tiles){
  const a=old.get(t.id),p=t.annualSocial,s=a.science,n=population.get(t.id)??0
  const neighbors=a.neighbors.map(id=>old.get(id)).filter(u=>u?.science&&u.neighbors.includes(a.id)&&!wars.has(a.legalOwnerId)&&!wars.has(u.legalOwnerId))
  let transfer=0;for(const u of neighbors)transfer=Math.max(transfer,knowledgeTransfer(u.science.knowledge,s.knowledge,.5,p.social[2],.1))
  const research=n?configuredResearchProjection({inputs:[n/100,Math.min(1,p.capital/100),.1+a.technologyAdoption.tool],environment:p.government.institutionTrust,complexity:s.knowledge,scale:.25,complexityCoefficient:.02,earlyEligible:false}).output:0
  const retained=retainedKnowledge(s.knowledge,.01,p.culture,1),knowledge=retained+knowledgeChange({research,transfer,spillover:0,loss:0})
  const next={knowledge,technologies:{}}
  for(const id of catalog){
   let v=s.technologies[id]
   if(!v&&n>0){
    const source=neighbors.find(u=>u.science.technologies[id]?.application>0)
    const readiness=applicationReadiness([unit(knowledge/2),a.technologyAdoption.tool,unit(n/100),unit(p.capital/100),p.prosperity,1-p.fatigue])
    const discovered=draw(closing.seed,closing.year,t.id,'discovery:'+id)<discoveryProbability(.08*readiness,1)
    if(source){const law=proposeKnowledgeTransfer({from:source.id,to:t.id,knowledgeId:id,channel:'research-exchange',accepted:true});if(law.effects.includes('propose-knowledge-transfer')){v={knownYear:closing.year,knowledge:source.science.technologies[id].knowledge,application:0,production:0,adoption:0};event(t,id,'technology-transferred',law,{sourceTileId:source.id})}}
    else if(discovered){const law=proposePracticalTechnology({technologyId:id,factors:{theory:unit(knowledge/2),prototypeEquipment:a.technologyAdoption.tool,skills:p.social[2],funding:unit(p.capital/100),demand:p.prosperity,resources:1-p.fatigue},accepted:true});if(law.effects.includes('propose-practical-technology')){v={knownYear:closing.year,knowledge,application:0,production:0,adoption:0};if(!known.has(id)){closing.entities.technologies.push({id,firstDiscoveredYear:closing.year,originTileId:t.id});known.add(id)}event(t,id,'technology-discovered',law)}}
   }
   if(!v)continue
   const application=unit(v.application+.05*unit(knowledge/2)),production=Math.min(application,unit(n/100)*unit(p.capital/100)),adoption=configuredScienceAdoption({current:v.adoption,conditions:p.prosperity,capacity:production,years:1}).adoption
   validateTechnologyAdoption({technologyId:id,proposedShare:adoption,supplyCapacityShare:production,equipmentCapacityShare:production,infrastructureCapacityShare:production})
   next.technologies[id]={knownYear:v.knownYear,...technologyLayers(Math.max(v.knowledge,knowledge),application,production,adoption)}
  }
  t.science=next
 }
 validatePrototypeScience(closing)
}
