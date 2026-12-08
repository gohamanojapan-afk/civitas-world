import {configuredGovernanceAdjustment,configuredStateFormation} from '../engine/src/models/configured-government.mjs'
import {configuredPoliticalSupport} from '../engine/src/models/configured-ideology.mjs'
import {configuredReligiousAdjustment} from '../engine/src/models/configured-religion.mjs'
import {configuredAuthorityAfter} from '../engine/src/models/configured-persons.mjs'
import {configuredNationalIdentity} from '../engine/src/models/configured-integration.mjs'
import {configuredDiplomaticProjection} from '../engine/src/models/configured-diplomacy.mjs'
import {configuredWarFatigue} from '../engine/src/models/configured-conflict.mjs'
import {configuredCulturalAdjustment} from '../engine/src/models/configured-culture.mjs'
import {configuredHistoricalSignificance} from '../engine/src/models/configured-relations.mjs'
import {configuredPeaceDuration,configuredHistoricalLegacy} from '../engine/src/models/configured-history.mjs'
import {configuredSocialIntegration} from '../engine/src/models/configured-demography.mjs'
import {configuredAnnualCapital} from '../engine/src/models/configured-industry.mjs'
import {configuredCurrencyTrust} from '../engine/src/models/configured-finance.mjs'
import {civilizationProsperity} from '../engine/src/models/sm18.mjs'
import {fraction,count,nonnegative} from '../engine/src/models/numeric.mjs'
import {assessFoodDisruption} from '../codex/src/firm-food.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
import {validateGenesisCities} from './prototype-genesis.mjs'
import {applyPrototypeMajorEvents,validatePrototypePoliticalState,createPrototypeEventIndex} from './prototype-effects.mjs'
import {selectPrototypeStateReview} from './prototype-events.mjs'
import {applyPrototypeIdeologies,validatePrototypeIdeologies} from './prototype-ideology.mjs'
import {applyPrototypeAffiliation,validateReligiousPopulation} from './religious-population.mjs'
import {applyPrototypeReligiousTransitions,planPrototypeReligiousTransitions} from './prototype-religious-transitions.mjs'
import {describeEventEvidence} from '../codex/src/history-evidence.mjs'
// Provisional scoped prototype profile. This is not a nation, religion or
// ethnic registry. No legal rights, affiliation, ownership or events of
// formation are manufactured by these intensive state calculations.
export function createAnnualSocialProfile(){
 return {government:{governmentSupport:.5,performanceLegitimacy:.5,institutionTrust:.5,historicalLegitimacy:.5,autonomy:Array(5).fill(.5)},social:Array(6).fill(.5),support:[.5,.5],faith:.5,religiousTrust:.5,religiousRelations:.5,religiousMemory:0,authority:.5,identity:.5,diplomacy:0,fatigue:0,culture:.5,culturalAuthority:.5,memory:1,capital:100,currencyTrust:.5,peace:0,golden:{active:false,duration:0},foodDisrupted:false,prosperity:.5,significance:0,formationProbability:0}
}
export function validateAnnualSocialProfiles(world){
 validatePrototypePoliticalState(world)
 validateReligiousPopulation(world)
 validatePrototypeIdeologies(world)
 validateGenesisCities(world)
 for(const t of world.tiles){const p=t.annualSocial;if(p===undefined)continue
 for(const k of ['faith','religiousTrust','religiousRelations','authority','identity','fatigue','culture','culturalAuthority','currencyTrust','prosperity','significance','formationProbability'])fraction(p[k],k)
 for(const k of ['religiousMemory','memory','capital','peace'])nonnegative(p[k],k)
 for(const k of ['governmentSupport','performanceLegitimacy','institutionTrust','historicalLegitimacy'])fraction(p.government[k],k)
 for(const [arr,n] of [[p.government.autonomy,5],[p.social,6],[p.support,2]]){if(!Array.isArray(arr)||arr.length!==n)throw new RangeError('invalid social axes');arr.forEach(v=>fraction(v,'axis'))}
 if(Math.abs(p.support.reduce((a,b)=>a+b,0)-1)>1e-10||!Number.isFinite(p.diplomacy)||Math.abs(p.diplomacy)>1||typeof p.foodDisrupted!=='boolean'||typeof p.golden.active!=='boolean')throw new RangeError('invalid social profile')
 nonnegative(p.golden.duration,'legacy duration')
 }
 if(world.annualChronicle!==undefined){if(!Array.isArray(world.annualChronicle))throw new RangeError('chronicle');const ids=new Set();for(const e of world.annualChronicle){if(typeof e.eventId!=='string'||!e.eventId||ids.has(e.eventId)||count(e.start,'event year')>world.year)throw new RangeError('chronicle identity');ids.add(e.eventId)}}
}
const adjust=(current,target)=>({current,target})
// Prototype mapping: available food and actual consumption are distinct.
// No event probability is treated as an automatic change of sovereignty.
// Currency, authority, diplomacy and social profiles here are illustrative
// indices, not bank balances, legal offices or diplomatic treaties.
export function applyAnnualSocialProfiles(opening,closing,proposals,policy={},exchanges=[],completedByTile=new Map()){
 if(!policy||typeof policy!=='object'||Array.isArray(policy)||Object.keys(policy).some(k=>!['enabled','peaceVerified','currencyEligible','completedInvestment','goldenEntry','stateFormationReview','majorEvents','international','warEffects','religiousTransitions','authorityDecisions'].includes(k)))throw new RangeError('invalid social policy')
 if(policy.enabled===undefined||policy.enabled===false)return
 if(policy.enabled!==true||typeof policy.peaceVerified!=='boolean'||typeof policy.currencyEligible!=='boolean')throw new RangeError('explicit prototype policy required')
 if(policy.stateFormationReview!==undefined&&typeof policy.stateFormationReview!=='boolean')throw new RangeError('invalid review policy')
 if(policy.majorEvents!==undefined&&typeof policy.majorEvents!=='boolean')throw new RangeError('invalid major events policy')
 validateAnnualSocialProfiles(opening)
 const before=new Map(opening.tiles.map(t=>[t.id,t])),after=new Map(closing.tiles.map(t=>[t.id,t])),residentsByTile=new Map()
 for(const g of closing.entities?.populationGroups??[])residentsByTile.set(g.tileId,(residentsByTile.get(g.tileId)??0)+g.population)
 const wartime=new Set((opening.entities?.wars??[]).filter(w=>w.status==='active').flatMap(w=>w.parties))
 if(!closing.annualChronicle)closing.annualChronicle=[]
 const index=createPrototypeEventIndex(closing)
 for(const {id,projection,consumption} of proposals){
  const t=before.get(id),p=t.annualSocial;if(!p)continue
  const next=after.get(id),food=projection.demand===0?1:fraction(Math.min(1,consumption.consumed/projection.demand),'food satisfaction')
  const government=configuredGovernanceAdjustment({governmentSupport:adjust(p.government.governmentSupport,food),performanceLegitimacy:adjust(p.government.performanceLegitimacy,food),institutionTrust:adjust(p.government.institutionTrust,food),historicalLegitimacy:{current:p.government.historicalLegitimacy},autonomy:p.government.autonomy.map(x=>adjust(x,x)),years:1})
  const social=configuredSocialIntegration(p.social.map(current=>({current,contact:food,trust:p.government.institutionTrust,beta:0,exclusion:0})),1)
  const support=configuredPoliticalSupport({kind:'ideology',current:p.support,utilities:[food,1-food],temperature:1,years:1})
  const religion=configuredReligiousAdjustment({faith:adjust(p.faith,p.faith),trust:adjust(p.religiousTrust,p.religiousTrust),relations:adjust(p.religiousRelations,p.religiousRelations),memory:{current:p.religiousMemory,reactivation:0},years:1})
  const authority=configuredAuthorityAfter({kind:'historical',current:p.authority,achievement:food,loss:0,gainMultiplier:1,lossMultiplier:1,titleAbuse:0,years:1})
  const identity=configuredNationalIdentity({current:p.identity,economicContact:food,socialContact:p.social[0],trust:p.government.institutionTrust,discrimination:0,lossRate:0,years:1})
  const diplomacy=configuredDiplomaticProjection({drivers:{threatsA:[0],threatsB:[0],ideology:0,religion:0,economicDependency:0,grievance:0,gratitude:p.identity},weights:{commonThreat:0,ideology:0,religion:0,economicDependency:0,grievance:0,gratitude:1},baseline:0,min:-1,max:1,current:p.diplomacy,eventRate:0,years:1}).value
  const atWar=policy.warEffects===true&&wartime.has(t.legalOwnerId)
  const fatigue=configuredWarFatigue({current:p.fatigue,accumulation:atWar?.1:0,recovery:!atWar&&policy.peaceVerified?.1:0,years:1})
  const c=configuredCulturalAdjustment({preference:adjust(p.culture,food),authority:adjust(p.culturalAuthority,p.authority),ethnicMemory:{current:p.memory,reactivation:0},years:1})
  const capital=configuredAnnualCapital({capital:p.capital,completedInvestment:completedByTile.get(id)??policy.completedInvestment??0}).capital
  const currency=configuredCurrencyTrust({eligible:policy.currencyEligible,current:p.currencyTrust,scores:[food,food,p.government.institutionTrust,p.government.institutionTrust,p.identity,p.social[0],p.culture,p.authority],weights:Array(8).fill(.125),years:1})
  const peace=configuredPeaceDuration({previous:p.peace,satisfied:policy.peaceVerified&&!atWar,years:1}).duration
  const axes=[food,Math.min(1,capital/100),food,government.institutionTrust,social[1],food,social[2],c.preference]
  const prosperity=civilizationProsperity(axes,Array(8).fill(.125))
  const golden=configuredHistoricalLegacy({kind:'golden',active:p.golden.active,duration:p.golden.duration,score:prosperity,enter:policy.goldenEntry??.8,years:1})
  const formation=configuredStateFormation({axes:[food,food,government.institutionTrust,1-fatigue,social[0],government.performanceLegitimacy],accumulatedYears:closing.year,base:.1,sensitivity:5,years:1,eligible:false})
  const significance=configuredHistoricalSignificance([food,authority,identity,Math.min(1,c.ethnicMemory),c.preference])
  // Law assessment reads realized supply, not potential harvest. Only an
  // observed change in shortage status is recorded. No automatic death,
  // rationing or conversion effect is executed.
  const law=assessFoodDisruption({demand:Math.ceil(projection.demand),domesticSupply:consumption.consumed,remainingImports:0,aid:0,reserves:0})
  const disrupted=law.eligible
  if(disrupted!==p.foodDisrupted){
   const eventId=JSON.stringify(['food-disruption',id,closing.year])
   const event=describeHistoricalEvent({eventId,start:closing.year,end:closing.year,fields:['economy','population'],regionIds:t.regionId?[t.regionId]:[],affectedRegionIds:t.regionId?[t.regionId]:[],subjectIds:[id]})
   const evidence=describeEventEvidence({eventId,participants:[{subjectId:id,role:'affected',kind:'tile'}],changes:[{subjectId:id,metricId:'food-disruption',unit:'boolean-as-number',before:Number(p.foodDisrupted),after:Number(disrupted)}]})
   closing.annualChronicle.push({...event,kind:disrupted?'food-disruption-start':'food-disruption-end',assessmentLawId:law.lawId,evidence,shortage:law.shortage})
  }
  const selected=(policy.stateFormationReview||policy.majorEvents)?selectPrototypeStateReview({world:closing,tile:next,profile:{government,fatigue,social},food,residents:residentsByTile.get(id)??0,seed:closing.seed,year:closing.year,index}):null
  if(selected?.review){(closing.stateFormationReviews??=[]).push(selected.review);closing.annualChronicle.push(selected.event);index.pending.set(id,selected.review);index.eventIds.add(selected.event.eventId)}
  next.annualSocial={government,social,support,faith:religion.faith,religiousTrust:religion.trust,religiousRelations:religion.relations,religiousMemory:religion.memory,authority,identity,diplomacy,fatigue,culture:c.preference,culturalAuthority:c.authority,memory:c.ethnicMemory,capital,currencyTrust:currency?.value??p.currencyTrust,peace,golden:{active:golden.active,duration:golden.duration},foodDisrupted:disrupted,prosperity,significance,formationProbability:selected?.probability??formation.probability}
  if(policy.majorEvents)applyPrototypeMajorEvents(closing,next,{selected,food,residents:residentsByTile.get(id)??0,profile:next.annualSocial,index})
 }
 if(policy.religiousTransitions!==undefined)applyPrototypeReligiousTransitions(closing,policy.religiousTransitions)
 else if(policy.majorEvents){applyPrototypeAffiliation(closing,exchanges);applyPrototypeReligiousTransitions(closing,planPrototypeReligiousTransitions(closing))}
 if(policy.majorEvents)applyPrototypeIdeologies(closing)
 validateAnnualSocialProfiles(closing)
}
