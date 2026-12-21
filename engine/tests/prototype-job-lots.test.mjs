import {validateJobLots,createJobLotMarket} from '../../controller/prototype-job-lots.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {initializeFacilityEconomy,validateFacilityEconomy} from '../../controller/prototype-facility-economy.mjs'
import {toolId,validateToolEconomy} from '../../controller/prototype-tool-economy.mjs'
import {facilityWorkingId,facilityMaterialId,facilityRoyaltyId,validateMerchantFacilities} from '../../controller/prototype-merchant-facilities.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
import {planQuarterlyWork,validateQuarterlyWork} from '../../controller/prototype-quarterly-work.mjs'
import {localLaborBudget} from '../../controller/prototype-household-economy.mjs'
const ids=['farm','mine']
function fixture(merchantCapital=50000,policy='prepaid',initialKits=4,workPolicy='quarterly',jobLotPolicy='market',workerMarketPolicy='legacy'){
 const tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.01,regionId:'r',neighbors:ids.filter(x=>x!==id),legalOwnerId:null,effectiveControllerId:null}))
 const climates={farm:{annualTemperatureC:20,annualPrecipitationMm:2000},mine:{annualTemperatureC:35,annualPrecipitationMm:0}}
 const geo={earth:{source:'merchant-facility-fixture',tiles,regions:[{id:'r',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}}
 const options={activeTiles:2,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',warehouseProcurementPolicy:'warehouses',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',toolEconomyPolicy:'durable',facilityEconomyPolicy:'expandable',merchantFacilityPolicy:'merchant',toolPreorderPolicy:policy,quarterlyWorkPolicy:workPolicy,jobLotPolicy,workerMarketPolicy}
 const state=initializeScenarioState(geo,options)
 // Controlled deposit, initial tools and sponsor equity; site starts with
 // no food or household goods. No actual desert deposit/equity claimed.
 state.world.mineralDeposits[0].tileId='mine';initializeFacilityEconomy(state.world,2)
 const opening=structuredClone(state.ledgerCheckpoint.state)
 opening.industrialInventory.set('goods:farm',50000);opening.industrialInventory.set('goods:mine',0);opening.industrialInventory.set(toolId('mine'),initialKits)
 opening.industrialInventory.set('merchant-capital:farm',merchantCapital)
 state.ledgerCheckpoint=new ConservationLedger(opening).checkpoint()
 return {geo,state}
}
const tile=(s,id)=>s.world.tiles.find(t=>t.id===id)



test('paid merchant processing integrates physical inventories, labor and replay',()=>{
 const {geo,state}=fixture(50000,'legacy',0),opening=structuredClone(state.ledgerCheckpoint.state)
 // A controlled initial stock, not a claim about naturally formed markets.
 for(const p of ['wool','dye'])opening.industrialInventory.set('trade-product:'+p+':farm',50)
 state.ledgerCheckpoint=new ConservationLedger(opening).checkpoint()
 let a=state,e
 for(let y=1;y<=3;y++){
  a=advanceScenarioState(a,geo,1,{onEmergence:x=>e=x})
  validateJobLots(a.world,a.ledgerCheckpoint.state,'market');validateQuarterlyWork(a.world,a.ledgerCheckpoint.state,'quarterly');assert.equal(e.purchasingPower.reconciled,true)
  console.log(JSON.stringify({jobLotFixture:{year:y,contracts:a.world.jobLotContracts,diagnostics:a.world.jobLotDiagnostics,tiles:a.world.tiles.map(t=>({id:t.id,finance:t.jobLotFinance,work:t.quarterlyWorkEvidence,food:t.annualFoodEvidence,remaining:t.localEconomyEvidence.remaining,road:t.infrastructureCondition}))}}))
  if(y===2){
   const contracts=a.world.jobLotContracts.filter(x=>x.kind==='textile')
   assert.ok(contracts.length>0);assert.ok(contracts.some(x=>x.origin==='mine'))
   assert.equal(tile(a,'farm').jobLotFinance.textileSold,contracts.length)
   assert.ok(tile(a,'mine').quarterlyWorkEvidence.jobLotWages>0)
   assert.ok(e.purchasingPower.cohorts[0].stages.some(x=>x.name==='quarterly-job-lot-market'))
   const bad=structuredClone(a);bad.world.jobLotContracts[0].sale++;assert.throws(()=>encodeAnnualCheckpoint(bad),/textile job settlement/)
  }
  a=decodeAnnualCheckpoint(encodeAnnualCheckpoint(a))
 }
})

test('public works require a funded treasury after subsistence reserve and convert materials and labor to roads',()=>{
 const {geo,state}=fixture(0,'legacy',0),a=advanceScenarioState(state,geo,1),w=a.world
 const farm=tile(a,'farm'),mine=tile(a,'mine'),snapshot=structuredClone(a.ledgerCheckpoint.state)
 for(const t of [farm,mine]){t.legalOwnerId='home';t.effectiveControllerId='home'}
 farm.infrastructureCondition=.4
 snapshot.industrialInventory.set('public-treasury:farm',950)
 const rows=new Map(ids.map(id=>[id,{quarterWorkers:[0,0,0,0],jobLotDays:0,jobLotWages:0}]))
 const tiles=new Map(w.tiles.map(t=>[t.id,t])),operations=[],stock=new Map(snapshot.industrialInventory)
 const opening={priceQuotes:new Map(ids.map(id=>[id,{foodQuote:1}])),publicPlan:{rows:new Map([['farm',{authorityId:'home',unmetRequest:0}]])}}
 const market=createJobLotMarket(w,{snapshot,stock,tiles,physical:null,gate:()=>({}),opening,dailyEnergy:2200,operations,rows})
 for(let q=1;q<=4;q++)market.runQuarter(q,new Map([['mine',2]]),new Map())
 const plan=market.finish(),f=plan.funds.get('farm'),ledger=new ConservationLedger(snapshot)
 ledger.commit('public-job-lots',operations)
 assert.equal(f.roadLots,5);assert.equal(f.publicWages,450);assert.equal(f.publicMaterials,500);assert.equal(f.treasuryClosing,0);assert.equal(plan.roadGains.get('farm'),.05)
 assert.ok(plan.postings.some(x=>x.filled<x.posted))
 assert.equal(ledger.snapshot().industrialInventory.get('goods:mine'),snapshot.industrialInventory.get('goods:mine')+450)
 console.log(JSON.stringify({publicJobFixture:{contracts:plan.contracts,finance:f,roadGain:plan.roadGains.get('farm')}}))
})

test('public roads integrate into annual investment and checkpoint with an actual active government',()=>{
 const base=fixture(0,'legacy',0)
 const names=['a','b','c','d','e','f'],tiles=names.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.01,regionId:'r',neighbors:names.filter((_,j)=>Math.abs(i-j)===1),legalOwnerId:null,effectiveControllerId:null}))
 const climate={annualTemperatureC:20,annualPrecipitationMm:2000}
 const geo={earth:{source:'road-fixture',tiles,regions:[{id:'r',tileIds:names}]},runtime:{tile:()=>({surfaceFractions:{landFraction:1},climate}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate}).potentialYieldPerKm2,temperatureSuitability:1})}}
 let a=initializeScenarioState(geo,{...base.state.scenario.settings,activeTiles:6,genesis:true})
 const snap=structuredClone(a.ledgerCheckpoint.state)
 for(const id of names){snap.industrialInventory.set('public-treasury:'+id,950);snap.food.set(id,200000000)}
 a.world.prototypeFoodClassification.food=names.map(id=>({id,kcal:[0,0,200000000,0,0,0]}))
 a.ledgerCheckpoint=new ConservationLedger(snap).checkpoint()
 let n=0
 for(let i=1;i<=4;i++){
  a=advanceScenarioState(a,geo,1);validateJobLots(a.world,a.ledgerCheckpoint.state,'market')
  n+=a.world.jobLotContracts.filter(x=>x.kind==='road').length
  console.log(JSON.stringify({integratedPublicJobFixture:{year:i,roads:a.world.jobLotContracts.filter(x=>x.kind==='road').length,treasury:a.world.tiles.map(t=>({id:t.id,opening:t.jobLotFinance.treasuryOpening,closing:t.jobLotFinance.treasuryClosing,road:t.infrastructureCondition,roadLots:t.jobLotFinance.roadLots,remaining:t.localEconomyEvidence.remaining}))}}))
  a=decodeAnnualCheckpoint(encodeAnnualCheckpoint(a))
 }
 assert.equal(n,30)
})

test('job lots and competitive quarterly services share the actual labor budget and savings',()=>{
 const {geo,state}=fixture(50000,'legacy',0,'quarterly','market','competitive'),opening=structuredClone(state.ledgerCheckpoint.state)
 for(const p of ['wool','dye'])opening.industrialInventory.set('trade-product:'+p+':farm',50)
 state.ledgerCheckpoint=new ConservationLedger(opening).checkpoint()
 let a=state,emergence
 for(let year=1;year<=3;year++){
  a=advanceScenarioState(a,geo,1,{onEmergence:x=>emergence=x});assert.equal(emergence.purchasingPower.reconciled,true)
  validateJobLots(a.world,a.ledgerCheckpoint.state,'market');validateQuarterlyWork(a.world,a.ledgerCheckpoint.state,'quarterly')
  for(const t of a.world.tiles){assert.equal(t.workerSavingsEvidence.wages,t.quarterlyWorkEvidence.wagesReceived+t.quarterlyWorkEvidence.jobLotWages);assert.equal(t.workerSavingsEvidence.closing,a.ledgerCheckpoint.state.industrialInventory.get('worker-savings:'+t.id))}
  a=decodeAnnualCheckpoint(encodeAnnualCheckpoint(a))
 }
})
