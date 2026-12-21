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
function fixture(merchantCapital=50000,policy='prepaid',initialKits=4,workPolicy='quarterly'){
 const tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.01,regionId:'r',neighbors:ids.filter(x=>x!==id),legalOwnerId:null,effectiveControllerId:null}))
 const climates={farm:{annualTemperatureC:20,annualPrecipitationMm:2000},mine:{annualTemperatureC:35,annualPrecipitationMm:0}}
 const geo={earth:{source:'merchant-facility-fixture',tiles,regions:[{id:'r',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}}
 const options={activeTiles:2,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',warehouseProcurementPolicy:'warehouses',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',toolEconomyPolicy:'durable',facilityEconomyPolicy:'expandable',merchantFacilityPolicy:'merchant',toolPreorderPolicy:policy,quarterlyWorkPolicy:workPolicy}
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


test('quarterly temporary work uses actual goods and annual labor, integrated replay',()=>{
 const {state,geo}=fixture(0,'legacy',0);let a=state,b=fixture(0,'legacy',0,'legacy').state,e
 for(let y=1;y<=4;y++){
  a=advanceScenarioState(a,geo,1,{onEmergence:x=>e=x});b=advanceScenarioState(b,geo,1)
  validateQuarterlyWork(a.world,a.ledgerCheckpoint.state,'quarterly')
  assert.equal(e.purchasingPower.reconciled,true)
  console.log(JSON.stringify({quarterlyWorkFixture:{year:y,contracts:a.world.quarterlyWorkContracts,diagnostics:a.world.quarterlyWorkDiagnostics,tiles:a.world.tiles.map(t=>({id:t.id,food:t.annualFoodEvidence,labor:t.localEconomyEvidence,work:t.quarterlyWorkEvidence,goods:a.ledgerCheckpoint.state.industrialInventory.get('goods:'+t.id)}))}}))
  if(y===2){const mine=tile(a,'mine'),farm=tile(a,'farm'),control=tile(b,'mine');assert.equal(a.world.quarterlyWorkContracts.length,4);assert.equal(mine.quarterlyWorkEvidence.awayDays,220);assert.equal(mine.quarterlyWorkEvidence.wagesReceived,220);assert.equal(mine.localEconomyEvidence.awayWork,1);assert.equal(farm.localEconomyEvidence.incomingWorkDays,220);assert.ok(mine.annualFoodEvidence.imports>control.annualFoodEvidence.imports);assert.equal(mine.annualFoodEvidence.harvest,control.annualFoodEvidence.harvest);assert.ok(e.purchasingPower.cohorts[0].stages.some(x=>x.name==='quarterly-commuter-wages'));console.log(JSON.stringify({quarterlyWorkComparison:{withWork:mine.annualFoodEvidence,control:control.annualFoodEvidence,wages:mine.quarterlyWorkEvidence.wagesReceived,population:mine.localEconomyEvidence.population,controlPopulation:control.localEconomyEvidence.population}}));const forged=structuredClone(a);forged.world.quarterlyWorkContracts[0].wage++;assert.throws(()=>encodeAnnualCheckpoint(forged),/quarterly work contract/)}
  a=decodeAnnualCheckpoint(encodeAnnualCheckpoint(a))
 }
})

test('no commuter wage without a real employer budget or reciprocal admitted route',()=>{
 const {geo,state}=fixture(0,'legacy',0),a=advanceScenarioState(state,geo,1),w=a.world,snapshot=structuredClone(a.ledgerCheckpoint.state),groups=w.entities.populationGroups
 const opening={operations:[],priceQuotes:new Map(ids.map(id=>[id,{foodQuote:1}]))}
 snapshot.industrialInventory.set('goods:farm',0)
 const noFunds=planQuarterlyWork(w,snapshot,opening,null,localLaborBudget(w,groups,[]),2200)
 assert.equal(noFunds.contracts.length,0)
 snapshot.industrialInventory.set('goods:farm',50000)
 const blocked=structuredClone(w);blocked.tiles.find(t=>t.id==='mine').effectiveControllerId='not-legal'
 const noRoute=planQuarterlyWork(blocked,snapshot,opening,null,localLaborBudget(blocked,groups,[]),2200)
 assert.equal(noRoute.contracts.length,0)
})
