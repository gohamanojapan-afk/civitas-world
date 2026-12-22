import test from 'node:test'
import assert from 'node:assert/strict'
import {initializeScenarioState,advanceScenarioState,planScenarioYear} from '../../controller/prototype-core.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
import {validateAnnualState} from '../../controller/annual-state-validation.mjs'
import {climateOpening} from '../../controller/prototype-food-climate.mjs'
import {createClassifiedFoodMarket} from '../../controller/prototype-classified-food-market.mjs'
import {createRegionalPriceQuotes} from '../../controller/prototype-regional-prices.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'

function fixture(owned=true){
 const ids=['a','b'],tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.04,regionId:'r',neighbors:ids.filter(x=>x!==id),legalOwnerId:null,effectiveControllerId:null}))
 const climates={a:{annualTemperatureC:20,annualPrecipitationMm:1500},b:{annualTemperatureC:25,annualPrecipitationMm:0}}
 const geo={earth:{source:'merchant-annual-fixture',tiles,regions:[{id:'r',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}}
 const settings={activeTiles:2,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',productiveInvestment:true,foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',quarterlyWorkPolicy:'quarterly',workerMarketPolicy:'competitive',temporaryCargoPolicy:'crews',entrepreneurPolicy:'worker-owned',entrepreneurEquipmentPolicy:'transport',entrepreneurStoragePolicy:'lease',merchantInventoryPolicy:owned?'owned':'legacy',commercePerWorkingAgeKcal:3400000,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,waterSupplyPolicy:'rain-only'}
 return {geo,state:initializeScenarioState(geo,settings)}
}
test('owned empty accounts survive annual planning, exact commits and save/resume without changing resident economy',()=>{
 const a=fixture(),b=fixture(false)
 let owned=a.state,legacy=b.state
 for(let i=0;i<5;i++){
  owned=decodeAnnualCheckpoint(encodeAnnualCheckpoint(owned))
  assert.deepEqual(planScenarioYear(owned,a.geo),planScenarioYear(legacy,b.geo))
  owned=advanceScenarioState(owned,a.geo,1)
  legacy=advanceScenarioState(legacy,b.geo,1)
  assert.deepEqual(owned.world,legacy.world)
  const stock=owned.ledgerCheckpoint.state
  for(const id of ['a','b']){
   assert.equal(stock.food.get('merchant-food:'+id),0)
   assert.equal(stock.inTransit.get('merchant-clearing:'+id),0)
   assert.equal(stock.food.get(id),legacy.ledgerCheckpoint.state.food.get(id))
  }
 }
 validateAnnualState(owned)
})
test('save validator rejects unregistered owner accounts and nonempty merchant clearing',()=>{
 const {state}=fixture()
 for(const [pool,id,value] of [['food','merchant-food:ghost',0],['inTransit','merchant-clearing:ghost',0],['inTransit','merchant-clearing:a',1]]){
  const bad=structuredClone(state)
  bad.ledgerCheckpoint.state[pool].set(id,value)
  assert.throws(()=>validateAnnualState(bad),/merchant/)
 }
 const legacy=fixture(false).state
 legacy.ledgerCheckpoint.state.food.set('merchant-food:a',0)
 assert.throws(()=>validateAnnualState(legacy),/unregistered merchant/)
})
test('classified opening price market reconciles nonzero merchant grain after exact owner-specific spoilage',()=>{
 const {state}=fixture()
 // Isolated stock fixture, not a claim that annual purchasing is connected.
 const before=state.ledgerCheckpoint.state
 before.food.set('a',6000)
 before.food.set('merchant-food:a',5000)
 state.world.prototypeFoodClassification.food=[{id:'a',kcal:[1000,0,5000,0,0,0]},{id:'merchant-food:a',kcal:[0,0,4000,1000,0,0]}]
 const opening=climateOpening(state.world,before),ops=[]
 const quotes=createRegionalPriceQuotes(state.world,opening.ledger,2200)
 const market=createClassifiedFoodMarket(state.world,opening.ledger,quotes,ops)
 assert.deepEqual(market.stockSnapshot().get('a'),[1000,0,5000,0,0,0].map((n,i)=>n-opening.losses.get('a')[i]))
 const l=new ConservationLedger(before)
 l.commit('opening',opening.operations)
 assert.deepEqual(l.snapshot().food,opening.ledger.food)
 assert.ok(opening.merchantLosses.get('a')[2]>0)
 assert.equal(market.rows.get('a').classes[2].openingStock,5000-opening.losses.get('a')[2])
})
