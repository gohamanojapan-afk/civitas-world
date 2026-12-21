import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {initializeScenarioState,advanceScenarioState,planScenarioYear} from '../../controller/prototype-core.mjs'
import {initializeFoodClassification} from '../../controller/prototype-food-classification.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
import {toolId,validateToolEconomy} from '../../controller/prototype-tool-economy.mjs'
import {initializeFacilityEconomy,planFacilityEconomy,validateFacilityEconomy} from '../../controller/prototype-facility-economy.mjs'
const ids=['farm','mine']
function fixture(){
 const tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.01,regionId:'r',neighbors:ids.filter(x=>x!==id),legalOwnerId:null,effectiveControllerId:null}))
 const climates={farm:{annualTemperatureC:20,annualPrecipitationMm:2000},mine:{annualTemperatureC:35,annualPrecipitationMm:0}}
 const geo={earth:{source:'facility-fixture',tiles,regions:[{id:'r',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}}
 const options={activeTiles:2,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',toolEconomyPolicy:'durable',facilityEconomyPolicy:'expandable'}
 const state=initializeScenarioState(geo,options)
 // Explicit controlled location and initial capital: not real resource data.
 state.world.mineralDeposits[0].tileId='mine';initializeFacilityEconomy(state.world,options.annualExtraction??2)
 const opening=structuredClone(state.ledgerCheckpoint.state)
 opening.food.set('mine',220000000);opening.industrialInventory.set('goods:farm',50000);opening.industrialInventory.set('goods:mine',50000);opening.industrialInventory.set(toolId('mine'),4);opening.industrialInventory.set('wood:mine',3)
 state.ledgerCheckpoint=new ConservationLedger(opening).checkpoint();delete state.world.prototypeFoodClassification;initializeFoodClassification(state.world,opening)
 return {geo,state}
}
const tile=(s,id)=>s.world.tiles.find(t=>t.id===id)
test('funded tool sales expand saturated physical slots: construction consumes materials and uses real workers; next-year capacity only',()=>{
 const {geo,state}=fixture(),legacy=structuredClone(state)
 delete legacy.world.prototypeFacilityEconomy;for(const t of legacy.world.tiles)delete t.facilityCapacity;legacy.scenario.settings.facilityEconomyPolicy='legacy'
 let a,b=state,c=legacy
 const years=[]
 for(let year=1;year<=3;year++){
  b=advanceScenarioState(b,geo,1,{onEmergence:x=>a=x});c=advanceScenarioState(c,geo,1)
  validateFacilityEconomy(b.world,b.ledgerCheckpoint.state,'expandable');validateToolEconomy(b.world,b.ledgerCheckpoint.state,'durable')
  assert.equal(a.purchasingPower.reconciled,true)
  const m=tile(b,'mine'),z=tile(c,'mine')
  years.push({year,expansion:{capacities:m.facilityCapacity,build:m.facilityEvidence,tools:m.toolEconomyEvidence,food:m.annualFoodEvidence,construction:m.localEconomyEvidence.construction},control:{mineWorkers:z.toolEconomyEvidence.mineWorkers,smelters:z.toolEconomyEvidence.smelters,smiths:z.toolEconomyEvidence.smiths,sold:z.toolEconomyEvidence.sold,food:z.annualFoodEvidence}})
  if(year===1){
   assert.equal(m.toolEconomyEvidence.mineWorkers,2);assert.ok(m.toolEconomyEvidence.sold>0)
   assert.equal(m.facilityEvidence.built.mine,1);assert.equal(m.facilityEvidence.built.smelter,1);assert.equal(m.facilityEvidence.built.smith,1)
   assert.equal(m.facilityEvidence.workers,6);assert.equal(m.facilityEvidence.goodsUsed,600);assert.equal(m.facilityEvidence.woodUsed,0)
   assert.deepEqual(m.facilityCapacity,{mine:3,smelter:3,smith:3})
   const p=planScenarioYear(b,geo);assert.equal(p.environment.resources.minerals[0].extracted,2) // only one usable mine kit despite 3 slots
   b=decodeAnnualCheckpoint(encodeAnnualCheckpoint(b))
  }
 }
 assert.equal(years[1].expansion.tools.mineTargetWorkers,3);assert.equal(years[1].expansion.tools.closing,2);assert.equal(years[2].expansion.tools.sold,3);assert.equal(years[2].control.sold,2);assert.equal(years[2].expansion.tools.mineWorkers,3);assert.deepEqual(years[2].expansion.capacities,{mine:4,smelter:4,smith:4})
 const wrong=structuredClone(b);tile(wrong,'mine').facilityCapacity.smith++;assert.throws(()=>encodeAnnualCheckpoint(wrong),/facility slot conservation/)
 console.log(JSON.stringify({facilityControlled:years}))
})
test('unfunded, food-deficit, and worker-limited sites do not acquire new equipment',()=>{
 const {state}=fixture(),w=state.world,snapshot=state.ledgerCheckpoint.state
 const rows=new Map(ids.map(id=>[id,{openingGoods:50000,foodReserve:0,paid:450,unfilled:10,foodUnmet:0,mineWorkers:id==='mine'?2:0,smelters:2,smiths:2}]))
 const toolPlan={rows,shipments:[{source:'mine',buyer:'farm'}]}
 const options=()=>({toolPlan,labor:new Map(ids.map(id=>[id,{remaining:10,construction:0}])),food:new Map(ids.map(id=>[id,{harvest:500000000,openingPopulation:100,unmet:0}])),priceQuotes:new Map(ids.map(id=>[id,{foodQuote:1}])),dailyEnergy:2200})
 let p=options();p.food.get('mine').unmet=1;let r=planFacilityEconomy(w,snapshot,p);assert.equal(r.rows.get('mine').workers,0);assert.equal(r.rows.get('mine').blocked.smith,'food-first')
 p=options();p.labor.get('mine').remaining=0;r=planFacilityEconomy(w,snapshot,p);assert.equal(r.rows.get('mine').workers,0);assert.equal(r.rows.get('mine').blocked.smith,'no-workers')
 p=options();r=planFacilityEconomy(w,snapshot,p);assert.equal(r.rows.get('mine').goodsUsed,300);assert.equal(r.rows.get('mine').woodUsed,3);assert.equal(r.next.industrialInventory.get('wood:mine'),0);assert.equal(r.next.industrialInventory.get('goods:mine'),49700)
 p=options();const poor=structuredClone(snapshot);poor.industrialInventory.set('goods:mine',0);r=planFacilityEconomy(w,poor,p);assert.equal(r.rows.get('mine').workers,0);assert.equal(r.rows.get('mine').blocked.smith,'no-investment-materials')
})
