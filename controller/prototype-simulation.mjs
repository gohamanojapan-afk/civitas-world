import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {createGeographyRuntime} from '../world/geography-runtime.mjs'
import {createGeographyModelInputs} from '../world/geography-model-inputs.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {annualFoodPopulationProjection} from '../engine/src/models/food-population-connection.mjs'
import {expectedBirths,integerMortality,stochasticPopulationRound} from '../engine/src/models/sm03.mjs'
import {configuredIndustrialOutput,configuredRoadTime,configuredLending} from '../engine/src/models/configured-economy.mjs'
import {createAnnualSocialProfile} from './annual-social.mjs'
import {initializeAnnualCheckpoint,commitStoredAnnualTick,loadAnnualCheckpoint} from './annual-checkpoint.mjs'
import {count,fraction,nonnegative} from '../engine/src/models/numeric.mjs'
// Explicit provisional demonstration policy, not historical measurements.
// Reference climate and area are inputs to this scenario only.
const DEFAULT=Object.freeze({seed:42,initialPopulation:100,cultivatedFraction:.002,forestFraction:.1,fertility:.5,potentialYieldPerKm2:2e9,dailyEnergy:2200,birthRate:.04,baseMortality:.006,shortageMortality:.08,forestCapacity:100,initialOre:100,annualExtraction:2,peaceVerified:true,currencyEligible:false,stateFormationReview:true,majorEvents:true,activeTiles:2})
function config(input={}){
 if(Object.keys(input).some(k=>!Object.hasOwn(DEFAULT,k)))throw new RangeError('unknown scenario setting')
 const p={...DEFAULT,...input}
 for(const k of ['seed','initialPopulation','initialOre','annualExtraction','activeTiles'])count(p[k],k)
 if(p.activeTiles<2||p.activeTiles>128||p.initialPopulation<2||p.seed>4294967295)throw new RangeError('scenario initial state')
 for(const k of ['cultivatedFraction','forestFraction','fertility'])fraction(p[k],k)
 if(p.cultivatedFraction+p.forestFraction>1)throw new RangeError('land allocation')
 for(const k of ['potentialYieldPerKm2','dailyEnergy','birthRate','baseMortality','shortageMortality','forestCapacity'])nonnegative(p[k],k)
 if(!p.dailyEnergy||!p.forestCapacity)throw new RangeError('positive energy and forest capacity')
 if(typeof p.peaceVerified!=='boolean'||typeof p.currencyEligible!=='boolean'||typeof p.stateFormationReview!=='boolean'||typeof p.majorEvents!=='boolean')throw new RangeError('explicit eligibility')
 return p
}
const draw=(seed,year,id,kind)=>createHash('sha256').update(JSON.stringify([seed,year,id,kind])).digest().readUInt32BE(0)/4294967296
const load=n=>readFile(new URL('../world/data/'+n+'-v1.json',import.meta.url),'utf8').then(JSON.parse)
export async function loadFixedScenarioGeography(){
 const [earth,climate,surface]=await Promise.all(['earth','climate','surface-fractions'].map(load))
 const runtime=createGeographyRuntime(earth,{datasets:{climate,'surface-fractions':surface}})
 return {earth,runtime,adapter:createGeographyModelInputs(earth,runtime)}
}
export function initializeScenarioState(geography,settings={}){
 const p=config(settings),{earth,runtime}=geography
 const by=new Map(earth.tiles.map(t=>[t.id,t]))
 const valid=id=>{const q=runtime.tile(id);return q.surfaceFractions?.landFraction>.5&&Number.isFinite(q.climate?.annualTemperatureC)&&Number.isFinite(q.climate?.annualPrecipitationMm)}
 const region=earth.regions.find(r=>r.tileIds.length>=2&&r.tileIds.slice(0,2).every(valid))
 if(!region)throw new RangeError('no eligible scenario region')
 const ids=region.tileIds.slice(0,2);for(const r of earth.regions)for(const id of r.tileIds){if(ids.length<p.activeTiles&&!ids.includes(id)&&valid(id))ids.push(id)}
 if(ids.length!==p.activeTiles)throw new RangeError('insufficient active tiles')
 const tiles=ids.map(id=>{
  const t=structuredClone(by.get(id)),g=runtime.tile(id)
  // Modern land fraction is used solely as a provisional scenario assumption.
  const land=t.areaKm2*g.surfaceFractions.landFraction
  t.historicalLandKm2=land;t.environment={fertility:p.fertility,forest:{area:land*p.forestFraction,biomass:p.forestFraction>0?p.forestCapacity/2:0,capacity:p.forestCapacity}}
  t.politicalFrontier=.5;t.technologyAdoption={tool:.1};t.annualSocial=createAnnualSocialProfile();return t
 })
 const groups=ids.flatMap((id,i)=>['female','male'].map((sex,j)=>{const population=j===0?Math.floor(p.initialPopulation/2):Math.ceil(p.initialPopulation/2),cohorts=Array(76).fill(0);cohorts[20]=population;return {id:'group:'+i+':'+sex,tileId:id,sex,population,cohorts}}))
 const world={year:0,seed:p.seed,tiles,entities:{populationGroups:groups,technologies:[{id:'tool'}],institutions:ids.map(id=>({id:'community:'+id,tileId:id,kind:'prototype-community'}))},annualChronicle:[],mineralDeposits:[{id:'ore',tileId:ids[0],known:p.initialOre}]}
 const ledger=new ConservationLedger({population:new Map(ids.map(id=>[id,p.initialPopulation])),food:new Map(ids.map(id=>[id,0])),inTransit:new Map(),reserves:new Map([['ore',p.initialOre]]),industrialInventory:new Map([['ore-stock',0],['goods',0]]),accounts:new Map()})
 return {world,ledgerCheckpoint:ledger.checkpoint(),scenario:{kind:'provisional-fixed-earth-demo-v1',settings:p,referenceSource:earth.source}}
}
export function planScenarioYear(state,geography){
 if(state.scenario?.kind!=='provisional-fixed-earth-demo-v1'||state.scenario.referenceSource!==geography.earth.source)throw new RangeError('scenario geography mismatch')
 const p=config(state.scenario.settings),year=state.world.year,ledger=state.ledgerCheckpoint.state
 const vital=[],requests=[],frontiers=[],technologyAdoption=[],forests=[]
 const groups=state.world.entities.populationGroups
 for(const tile of state.world.tiles){
  const id=tile.id,q=geography.runtime.tile(id),local=groups.filter(g=>g.tileId===id),f=local.find(g=>g.sex==='female'),m=local.find(g=>g.sex==='male')
  if(local.length!==2||!f||!m)throw new RangeError('scenario groups')
  const ag=geography.adapter.agriculturalInput(id,{id,total:tile.areaKm2,land:tile.historicalLandKm2,cultivatedKm2:tile.historicalLandKm2*p.cultivatedFraction,fertility:tile.environment.fertility},(h,g)=>({potentialYieldPerKm2:p.potentialYieldPerKm2,temperatureSuitability:Math.max(.1,1-Math.abs(g.climate.annualTemperatureC-20)/60)}))
  const {fertility,...input}=ag
  const waterDemand=Math.max(1,ag.area*1000),waterAvailable=Math.max(0,q.climate.annualPrecipitationMm*ag.area)
  Object.assign(input,{waterDemand,waterAvailable,inputs:{labor:1,seed:1,energy:1,materials:1},imports:0,exports:0,reserveRelease:0,loss:0,days:360,dailyEnergy:p.dailyEnergy})
  const projection=annualFoodPopulationProjection({...input,fertility,population:ledger.population.get(id)})
  const food=projection.demand===0?1:Math.min(1,(ledger.food.get(id)+projection.produced)/projection.demand)
  const births=stochasticPopulationRound(expectedBirths(f.cohorts,f.cohorts.map((_,i)=>i>=15&&i<45?p.birthRate:0),1),draw(p.seed,year,id,'birth'))
  const femaleBirths=stochasticPopulationRound(births/2,draw(p.seed,year,id,'sex'))
  let deaths=0
  for(const g of [f,m]){
   const cohortDeaths=g.cohorts.map((n,i)=>{const rate=p.baseMortality*(i>=75?5:1);return integerMortality(n,[rate,p.shortageMortality*(1-food)],1,draw(p.seed,year,g.id,'death:'+i)).deaths.reduce((a,b)=>a+b,0)})
   const total=cohortDeaths.reduce((a,b)=>a+b,0);deaths+=total
   vital.push({id:g.id,births:g===f?femaleBirths:births-femaleBirths,deaths:total,cohortDeaths})
  }
  requests.push({id,input,soil:{improvement:0,degradation:0},realized:{births,deaths,discarded:0}})
  frontiers.push({id,governance:tile.annualSocial.government.institutionTrust})
  technologyAdoption.push({id,technologyId:'tool',conditions:food,capacity:1})
  forests.push({id,harvest:0,damage:0,planting:0})
 }
 const tile=state.world.tiles[0],adoption=tile.technologyAdoption.tool
 const output=configuredIndustrialOutput({productivity:1+adoption,capital:tile.annualSocial.capital,labor:ledger.population.get(tile.id),facility:100,inputs:[]})
 const travel=configuredRoadTime(1,output,100)
 // Finance ineligible by default: primitive production has no bank loan.
 const credit=configuredLending({eligible:p.currencyEligible,equity:10,riskWeightedAssets:100,newRiskWeight:1,liquidityLimit:100,borrowerLimit:100})
 const extraction=Math.min(p.annualExtraction,ledger.reserves.get('ore'),state.world.mineralDeposits[0].known)
 const recipes=[{id:'goods',potential:output,facility:100,laborLimit:ledger.population.get(tile.id),transportLimit:100/travel,fundingLimit:credit??100,inputs:[{id:'ore-stock',perBatch:1}],outputs:[{id:'goods',perBatch:1}]}]
 return {requests,economy:{recipes},environment:{resources:{forests,minerals:[{id:'ore',discovered:0,extracted:extraction,inventoryId:'ore-stock'}]}},dynamics:{frontiers,technologyAdoption},populationPlan:{vital,moves:[]},socialPolicy:{enabled:true,peaceVerified:p.peaceVerified,currencyEligible:p.currencyEligible,stateFormationReview:p.stateFormationReview,majorEvents:p.majorEvents}}
}
export async function runScenarioYears(path,geography,years){
 count(years,'years');let state=await loadAnnualCheckpoint(path)
 for(let i=0;i<years;i++){
  const p=planScenarioYear(state,geography)
  const r=await commitStoredAnnualTick(path,state.world.year,p.requests,[],p.economy,p.environment,p.dynamics,p.populationPlan,p.socialPolicy)
  state=r.state
 }
 return state
}
export async function startScenario(path,geography,settings={}){
 await initializeAnnualCheckpoint(path,initializeScenarioState(geography,settings))
 return loadAnnualCheckpoint(path)
}
