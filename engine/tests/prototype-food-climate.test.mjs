import {test} from 'node:test'
import assert from 'node:assert/strict'
import {climateFoodLossRates,climateFoodLossLots,foodClimateReference,climateOpening,validateFoodClimate} from '../../controller/prototype-food-climate.mjs'
import {advanceFoodClassification,validateFoodClassification} from '../../controller/prototype-food-classification.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {initializeScenarioState,advanceScenarioState,planScenarioYear} from '../../controller/prototype-core.mjs'
import {commitAnnualTileAgriculture} from '../../controller/annual-tile-agriculture.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
const climate=(temperatureC,precipitationMm,water=0,river=false)=>foodClimateReference({climate:{annualTemperatureC:temperatureC,annualPrecipitationMm:precipitationMm},surfaceFractions:{oceanFraction:water},hydrography:{riverIds:river?['r']:[]}})
test('annual hazard distinguishes preservation, temperature and rain proxy; maintenance reduces hazard',()=>{
 const hot=climate(35,2000),desert=climate(35,10),cold=climate(-10,500),a=climateFoodLossRates(hot),b=climateFoodLossRates(desert),c=climateFoodLossRates(cold)
 assert.ok(a[0]>a[2]&&a[2]>a[4]);assert.ok(a[2]>b[2]);assert.ok(a[0]>c[0]);assert.ok(a[2]>c[2]);assert.equal(a[0],a[1]);assert.ok(climateFoodLossRates(hot,.65)[2]<a[2]);assert.ok(desert.dryingSuitability>hot.dryingSuitability)
 assert.ok(b[0]>.5) // hot desert is still hostile to unprocessed fresh food
 console.log(JSON.stringify({climateRates:{hot:a,desert:b,cold:c}}))
})
test('opening losses charge exact mixed classes before trade, no losses on newly harvested/transferred food',()=>{
 const l=new ConservationLedger({population:new Map([['a',1],['b',1]]),food:new Map([['a',6000],['b',0]]),inTransit:new Map([['escrow',0]]),reserves:new Map(),accounts:new Map()})
 const before=l.snapshot(),c=climate(35,2000),w={prototypeFoodClimate:{version:1},tiles:[{id:'a',foodClimate:c},{id:'b',foodClimate:c}],prototypeFoodClassification:{version:1,food:[{id:'a',kcal:Array(6).fill(1000)}],inTransit:[]}}
 const pre=climateOpening(w,before),loss=climateFoodLossLots(Array(6).fill(1000),c)
 assert.deepEqual(pre.operations[0].foodLots,loss);assert.equal(pre.ledger.food.get('a'),6000-loss.reduce((a,b)=>a+b,0));assert.equal(before.food.get('a'),6000)
 const ops=[...pre.operations,{kind:'recordHarvest',source:'a',amount:300,foodLots:[300,0,0,0,0,0]},{kind:'dispatchFood',from:'a',to:'escrow',amount:200},{kind:'deliverFood',from:'escrow',to:'b',amount:200}]
 l.commit('actual',ops);const next=advanceFoodClassification(w,before,ops,l.snapshot())
 assert.deepEqual(next.food.find(x=>x.id==='b').kcal,[200,0,0,0,0,0]);assert.equal(next.food.find(x=>x.id==='a').kcal[0],1000-loss[0]+100)
 for(let i=1;i<6;i++)assert.equal(next.food.find(x=>x.id==='a').kcal[i],1000-loss[i])
 assert.throws(()=>advanceFoodClassification(w,before,[{...pre.operations[0],foodLots:[pre.operations[0].amount,0,0,0,0,0]}],pre.ledger),/insufficient/)
})
function fixture(){
 const ids=['wet','desert','river'],tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.01,regionId:'r',neighbors:ids.filter((_,j)=>Math.abs(i-j)===1),legalOwnerId:null,effectiveControllerId:null}))
 const climates={wet:{annualTemperatureC:20,annualPrecipitationMm:2000},desert:{annualTemperatureC:35,annualPrecipitationMm:0},river:{annualTemperatureC:35,annualPrecipitationMm:0}}
 const geo={earth:{source:'climate-food-fixture',tiles,regions:[{id:'r',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id],hydrography:{riverIds:id==='river'?['nile']:[]}}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}}
 const settings={activeTiles:3,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',warehouseProcurementPolicy:'warehouses',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only'}
 return {geo,settings}
}
test('integrated river fishing independent of rain, shared labor, new food consumed before storage loss, checkpoint resume',()=>{
 const {geo,settings}=fixture();let s=initializeScenarioState(geo,{...settings,foodClassificationPolicy:'climate'})
 const p=planScenarioYear(s,geo),river=p.requests.find(r=>r.id==='river')
 assert.ok(river.fishingWorkers>0&&river.input.supplementalProduction>0);assert.equal(p.requests.find(r=>r.id==='desert').input.supplementalProduction,0)
 const bad=structuredClone(p);bad.requests.find(r=>r.id==='river').input.supplementalProduction++
 assert.throws(()=>commitAnnualTileAgriculture(s,0,bad.requests,bad.transfers,bad.economy,bad.environment,bad.dynamics,bad.populationPlan,bad.socialPolicy),/unauthorized fishing/)
 let produced=0,loss=0
 for(let y=1;y<=10;y++){
  s=advanceScenarioState(s,geo,1)
  validateFoodClimate(s.world,'climate');validateFoodClassification(s.world,s.ledgerCheckpoint.state,'climate')
  for(const t of s.world.tiles){
   const e=t.annualFoodClimateEvidence
   assert.ok(e.fishingWorkers<=t.localEconomyEvidence.farm);assert.equal(e.harvest.reduce((a,b)=>a+b,0),t.annualFoodEvidence.harvest)
   if(y===1)assert.equal(e.openingSpoilage.reduce((a,b)=>a+b,0),0)
   if(t.id==='river'){assert.equal(e.harvest[0],e.fishingKcal);assert.equal(e.harvest[2],0)}
   if(t.id==='desert')assert.equal(e.fishingKcal,0)
   produced+=e.fishingKcal;loss+=e.openingSpoilage.reduce((a,b)=>a+b,0)
  }
  if(y===5)s=decodeAnnualCheckpoint(encodeAnnualCheckpoint(s))
 }
 assert.ok(produced>0);assert.ok(loss>0)
 console.log(JSON.stringify({climateControlled:{produced,loss,tiles:s.world.tiles.map(t=>({id:t.id,population:s.ledgerCheckpoint.state.population.get(t.id),...t.annualFoodClimateEvidence}))}}))
})
