import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {initializeFacilityEconomy,validateFacilityEconomy} from '../../controller/prototype-facility-economy.mjs'
import {toolId,validateToolEconomy} from '../../controller/prototype-tool-economy.mjs'
import {facilityWorkingId,facilityMaterialId,facilityRoyaltyId,validateMerchantFacilities} from '../../controller/prototype-merchant-facilities.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
const ids=['farm','mine']
function fixture(merchantCapital=50000){
 const tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.01,regionId:'r',neighbors:ids.filter(x=>x!==id),legalOwnerId:null,effectiveControllerId:null}))
 const climates={farm:{annualTemperatureC:20,annualPrecipitationMm:2000},mine:{annualTemperatureC:35,annualPrecipitationMm:0}}
 const geo={earth:{source:'merchant-facility-fixture',tiles,regions:[{id:'r',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}}
 const options={activeTiles:2,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',warehouseProcurementPolicy:'warehouses',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',toolEconomyPolicy:'durable',facilityEconomyPolicy:'expandable',merchantFacilityPolicy:'merchant'}
 const state=initializeScenarioState(geo,options)
 // Controlled deposit, initial tools and sponsor equity; site starts with
 // no food or household goods. No actual desert deposit/equity claimed.
 state.world.mineralDeposits[0].tileId='mine';initializeFacilityEconomy(state.world,2)
 const opening=structuredClone(state.ledgerCheckpoint.state)
 opening.industrialInventory.set('goods:farm',50000);opening.industrialInventory.set('goods:mine',0);opening.industrialInventory.set(toolId('mine'),4)
 opening.industrialInventory.set('merchant-capital:farm',merchantCapital)
 state.ledgerCheckpoint=new ConservationLedger(opening).checkpoint()
 return {geo,state}
}
const tile=(s,id)=>s.world.tiles.find(t=>t.id===id)
test('capitalized buyer builds and owns a productive concession in a food-deficit site; actual wages, own tools and royalties reconcile',()=>{
 const {geo,state}=fixture(),control=fixture(0).state
 let a=state,b=control,evidence
 const rows=[]
 for(let y=1;y<=4;y++){
  a=advanceScenarioState(a,geo,1,{onEmergence:x=>evidence=x});b=advanceScenarioState(b,geo,1)
  validateMerchantFacilities(a.world,a.ledgerCheckpoint.state,'merchant');validateFacilityEconomy(a.world,a.ledgerCheckpoint.state,'expandable');validateToolEconomy(a.world,a.ledgerCheckpoint.state,'durable');assert.equal(evidence.purchasingPower.reconciled,true)
  const t=tile(a,'mine'),c=tile(b,'mine'),project=a.world.merchantFacilityProjects[0],stock=a.ledgerCheckpoint.state.industrialInventory
  rows.push({year:y,project,site:{food:t.annualFoodEvidence,slots:t.facilityCapacity,tools:t.toolEconomyEvidence,construction:t.localEconomyEvidence.construction,transport:t.localEconomyEvidence.facilityTransport,goods:stock.get('goods:mine')},merchant:{fund:tile(a,'farm').merchantFacilityFund,closing:stock.get('merchant-capital:farm'),working:stock.get(facilityWorkingId('mine'))},control:{food:c.annualFoodEvidence,slots:c.facilityCapacity,tools:c.toolEconomyEvidence,projects:b.world.merchantFacilityProjects.length}})
  assert.equal(b.world.merchantFacilityProjects.length,0)
  assert.equal(stock.get(facilityMaterialId('mine')),0);assert.equal(stock.get(facilityRoyaltyId('farm')),0)
  if(y===1){
   assert.ok(t.annualFoodEvidence.unmet>0);assert.ok(project);assert.equal(project.site,'mine');assert.equal(project.owner,'farm');assert.equal(project.wages,7*project.wagePerWorker);assert.equal(project.materials,600);assert.equal(project.workingCapital,200);assert.equal(t.localEconomyEvidence.construction,6);assert.equal(t.localEconomyEvidence.facilityTransport,1);assert.deepEqual(t.facilityCapacity,{mine:3,smelter:3,smith:3})
   assert.equal(tile(a,'farm').merchantFacilityFund.closing,50000-project.cost)
   a=decodeAnnualCheckpoint(encodeAnnualCheckpoint(a))
  }
 }
 console.log(JSON.stringify({merchantFacilityControlled:rows}))
 assert.ok(rows[1].site.food.imports>rows[1].control.food.imports);assert.equal(rows[1].site.tools.fundedOwnKits,1);assert.equal(rows[1].merchant.working,0)
 assert.equal(rows[2].site.tools.mineWorkers,3);assert.ok(rows[2].site.tools.royaltiesPaid>0);assert.ok(rows[2].project.lifetimeRoyalties>0)
 const forged=structuredClone(a);forged.world.merchantFacilityProjects[0].workingSpent++;assert.throws(()=>encodeAnnualCheckpoint(forged),/merchant (working capital reconciliation|facility account)/)
})
test('no external equity means no externally financed facility and no invented wages',()=>{
 const {geo,state}=fixture(0),a=advanceScenarioState(state,geo,1)
 assert.equal(a.world.merchantFacilityProjects.length,0);assert.equal(a.world.merchantFacilityDiagnostics['no-merchant-capital'],1);assert.equal(tile(a,'mine').localEconomyEvidence.construction,0)
})
