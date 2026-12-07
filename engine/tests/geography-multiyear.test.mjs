import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createGeographyRuntime} from '../../world/geography-runtime.mjs'
import {createGeographyModelInputs} from '../../world/geography-model-inputs.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {initializeAnnualCheckpoint,commitStoredAnnualTick,loadAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
import {hazardProbability} from '../src/models/sm01.mjs'
import {configuredRoadTime,configuredIndustrialOutput,configuredLending} from '../src/models/configured-economy.mjs'
import {expectedBirths,integerMortality} from '../src/models/sm03.mjs'
import {configuredStateFormation,configuredGovernanceAdjustment} from '../src/models/configured-government.mjs'
import {configuredPoliticalSupport} from '../src/models/configured-ideology.mjs'
import {configuredReligiousAdjustment} from '../src/models/configured-religion.mjs'
import {configuredAuthorityAfter} from '../src/models/configured-persons.mjs'
import {configuredNationalIdentity} from '../src/models/configured-integration.mjs'
import {configuredDiplomaticProjection} from '../src/models/configured-diplomacy.mjs'
import {configuredWarFatigue} from '../src/models/configured-conflict.mjs'
import {configuredCulturalAdjustment} from '../src/models/configured-culture.mjs'
import {configuredHistoricalLegacy,configuredPeaceDuration} from '../src/models/configured-history.mjs'
import {configuredHistoricalSignificance} from '../src/models/configured-relations.mjs'
const load=n=>JSON.parse(readFileSync(new URL('../../world/data/'+n+'-v1.json',import.meta.url),'utf8'))
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8*Math.max(1,Math.abs(a),Math.abs(b)))
// This is a real-geography-backed scenario, NOT an approved autonomous
// world generator. Demography, resource quantities, economics and social
// drivers are synthetic scenario assumptions, not historical observations.
test('real fixed earth reference + 20 persisted annual transitions with all 18 model interfaces',async t=>{
 const earth=load('earth'),climate=load('climate'),surface=load('surface-fractions')
 assert.equal(earth.tiles.length,29136)
 const runtime=createGeographyRuntime(earth,{datasets:{climate,'surface-fractions':surface}})
 const geo=createGeographyModelInputs(earth,runtime)
 const by=new Map(earth.tiles.map(t=>[t.id,t]))
 const eligible=id=>{const q=runtime.tile(id);return q.climate&&Number.isFinite(q.climate.annualTemperatureC)&&Number.isFinite(q.climate.annualPrecipitationMm)&&q.surfaceFractions?.landFraction>.5}
 const region=earth.regions.find(r=>r.tileIds.length>=2&&r.tileIds.slice(0,2).every(eligible))
 assert.ok(region)
 const ids=region.tileIds.slice(0,2),tiles=ids.map(id=>{const tile=structuredClone(by.get(id));tile.environment={fertility:.5,forest:{area:tile.areaKm2*.1,biomass:50,capacity:100}};tile.politicalFrontier=.5;tile.technologyAdoption={tool:.1};return tile})
 const groups=ids.map((id,i)=>{const cohorts=Array(76).fill(0);cohorts[20]=10;return {id:'g'+i,tileId:id,population:10,cohorts}})
 const world={year:0,tiles,entities:{populationGroups:groups,technologies:[{id:'tool'}]},waterBasins:[{id:'up',stock:20,nextDown:'down'},{id:'down',stock:20,nextDown:null}],mineralDeposits:[{id:'ore',tileId:ids[0],known:20}]}
 const ledger=new ConservationLedger({population:new Map(ids.map(id=>[id,10])),food:new Map(ids.map(id=>[id,0])),inTransit:new Map(),reserves:new Map([['ore',100]]),industrialInventory:new Map([['ore-stock',0],['goods',0]]),accounts:new Map()})
 const dir=await mkdtemp(join(tmpdir(),'civitas-real-geo-'));t.after(()=>rm(dir,{recursive:true,force:true}));const path=join(dir,'world.json')
 await initializeAnnualCheckpoint(path,{world,ledgerCheckpoint:ledger.checkpoint()})
 let state=await loadAnnualCheckpoint(path),support=[1,0],faith=.4,trust=.5,relation=.5,authority=.5,identity=.2,diplomacy=0,fatigue=.8,culture=.3,memory=1,peace=0,legacy={active:false,duration:0},gov={governmentSupport:.5,performanceLegitimacy:.5,institutionTrust:.5,historicalLegitimacy:.5,autonomy:Array(5).fill(.5)}
 for(let y=0;y<20;y++){
  const requests=state.world.tiles.map((tile,i)=>{
   // Explicit historical cultivated area. The reference temperature is used
   // only in this scenario's suitability policy, never as historical state.
   const input=geo.agriculturalInput(tile.id,{id:tile.id,total:tile.areaKm2,land:tile.areaKm2/2,cultivatedKm2:tile.areaKm2*.001,fertility:tile.environment.fertility},(h,g)=>({potentialYieldPerKm2:1e9,temperatureSuitability:Math.max(.1,1-Math.abs(g.climate.annualTemperatureC-20)/60)}))
   const {fertility,...ag}=input
   const g=state.world.entities.populationGroups[i],births=Math.floor(expectedBirths([g.population],[.02],1))
   return {id:tile.id,input:{...ag,waterAvailable:2,waterDemand:2,inputs:{labor:1,seed:1,energy:1,materials:1},imports:0,exports:0,reserveRelease:0,loss:0,days:360,dailyEnergy:2200},soil:{improvement:0,degradation:0},realized:{births,deaths:0,discarded:0}}
  })
  // SM03 competing mortality is exercised with zero hazards in this stable fixture.
  for(const g of state.world.entities.populationGroups)assert.equal(integerMortality(g.population,[0,0,0,0],1,.5).survivors,g.population)
  const plan={vital:state.world.entities.populationGroups.map((g,i)=>({id:g.id,births:requests[i].realized.births,deaths:0,cohortDeaths:Array(76).fill(0)})),moves:[]}
  const adoption=state.world.tiles[0].technologyAdoption.tool
  const output=configuredIndustrialOutput({productivity:1+adoption,capital:100,labor:100,facility:100,inputs:[]})
  const travel=configuredRoadTime(1,output,100)
  const credit=configuredLending({eligible:true,equity:10,riskWeightedAssets:100,newRiskWeight:1,liquidityLimit:100,borrowerLimit:100})
  assert.ok(travel>=1&&credit>=0)
  const resources={water:[{id:'up',precipitation:5,evaporation:1,consumption:2,outflow:2},{id:'down',precipitation:3,evaporation:1,consumption:2,outflow:2}],forests:ids.map(id=>({id,harvest:0,damage:0,planting:0})),minerals:[{id:'ore',discovered:0,extracted:1,inventoryId:'ore-stock'}]}
  const recipes=[{id:'goods',potential:Math.min(output,credit),facility:5,laborLimit:5,transportLimit:5,fundingLimit:5,inputs:[{id:'ore-stock',perBatch:1}],outputs:[{id:'goods',perBatch:1}]}]
  const d={frontiers:ids.map(id=>({id,governance:gov.institutionTrust})),technologyAdoption:ids.map(id=>({id,technologyId:'tool',conditions:1,capacity:1}))}
  const result=await commitStoredAnnualTick(path,y,requests,[],{recipes},{resources},d,plan)
  state=await loadAnnualCheckpoint(path);assert.deepEqual(state,result.state)
  assert.equal(state.world.year,y+1);assert.equal(state.ledgerCheckpoint.journal.length,y+1)
  assert.deepEqual(state.world.tiles.map(t=>t.id),ids)
  assert.equal(state.ledgerCheckpoint.state.reserves.get('ore'),99-y)
  assert.equal(state.ledgerCheckpoint.state.industrialInventory.get('goods'),y+1)
  close(state.world.waterBasins.reduce((s,b)=>s+b.stock,0),40)
  assert.ok(state.world.tiles.every(t=>t.environment.forest.biomass>=50))
  const foodScore=Math.min(1,result.proposals[0].projection.capacity/Math.max(1,state.ledgerCheckpoint.state.population.get(ids[0])))
  // Social and historical calculations remain separate diagnostic trajectories,
  // not event selections or ownership writes. Explicit normalized mappings.
  const formation=configuredStateFormation({axes:[1,foodScore,gov.institutionTrust,1,1,gov.performanceLegitimacy],accumulatedYears:y+1,base:.1,sensitivity:5,years:1,eligible:true})
  assert.ok(formation.probability>=0&&formation.probability<=1)
  const adjust=(current,target)=>({current,target})
  gov=configuredGovernanceAdjustment({governmentSupport:adjust(gov.governmentSupport,foodScore),performanceLegitimacy:adjust(gov.performanceLegitimacy,foodScore),institutionTrust:adjust(gov.institutionTrust,foodScore),historicalLegitimacy:{current:gov.historicalLegitimacy},autonomy:gov.autonomy.map(x=>adjust(x,.5)),years:1})
  support=configuredPoliticalSupport({kind:'ideology',current:support,utilities:[foodScore,0],temperature:1,years:1});close(support.reduce((s,v)=>s+v,0),1)
  const religion=configuredReligiousAdjustment({faith:adjust(faith,.5),trust:adjust(trust,.5),relations:adjust(relation,.5),memory:{current:0,reactivation:0},years:1});({faith,trust,relations:relation}=religion)
  authority=configuredAuthorityAfter({kind:'historical',current:authority,achievement:foodScore,loss:0,gainMultiplier:1,lossMultiplier:1,titleAbuse:0,years:1})
  identity=configuredNationalIdentity({current:identity,economicContact:foodScore,socialContact:.5,trust:gov.institutionTrust,discrimination:0,lossRate:0,years:1})
  diplomacy=configuredDiplomaticProjection({drivers:{threatsA:[0],threatsB:[0],ideology:0,religion:0,economicDependency:0,grievance:0,gratitude:identity},weights:{commonThreat:0,ideology:0,religion:0,economicDependency:0,grievance:0,gratitude:1},baseline:0,min:-1,max:1,current:diplomacy,eventRate:0,years:1}).value
  fatigue=configuredWarFatigue({current:fatigue,accumulation:0,recovery:.1,years:1})
  const cultural=configuredCulturalAdjustment({preference:adjust(culture,foodScore),authority:adjust(culture,authority),ethnicMemory:{current:memory,reactivation:0},years:1});culture=cultural.preference;memory=cultural.ethnicMemory
  const score=configuredHistoricalSignificance([foodScore,authority,identity,memory,culture])
  legacy=configuredHistoricalLegacy({kind:'golden',active:legacy.active,duration:legacy.duration,score,enter:.8,years:1})
  peace=configuredPeaceDuration({previous:peace,satisfied:true,years:1}).duration
  assert.ok(!legacy.eligible&&hazardProbability(0,1)===0)
 }
 assert.equal(peace,20)
 assert.ok(fatigue<.8&&identity>.2&&memory<1)
 assert.equal(state.ledgerCheckpoint.state.reserves.get('ore'),80)
 assert.equal(earth.year,0);assert.equal(earth.tiles.length,29136)
 console.log(JSON.stringify({scope:'real reference, two active tiles, 20 annual persisted ticks, synthetic scenario drivers, 18 model interfaces',tileIds:ids,years:state.world.year,referenceTiles:earth.tiles.length,transactions:state.ledgerCheckpoint.journal.length,remainingOre:state.ledgerCheckpoint.state.reserves.get('ore')}))
})
