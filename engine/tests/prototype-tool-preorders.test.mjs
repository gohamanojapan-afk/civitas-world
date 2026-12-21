import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {initializeFacilityEconomy,validateFacilityEconomy} from '../../controller/prototype-facility-economy.mjs'
import {toolId,validateToolEconomy} from '../../controller/prototype-tool-economy.mjs'
import {facilityWorkingId,facilityMaterialId,facilityRoyaltyId,validateMerchantFacilities} from '../../controller/prototype-merchant-facilities.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
import {toolOrderEscrow,validateToolPreorders,planToolPreorders} from '../../controller/prototype-tool-preorders.mjs'
const ids=['farm','mine']
function fixture(merchantCapital=50000,policy='prepaid',initialKits=4){
 const tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.01,regionId:'r',neighbors:ids.filter(x=>x!==id),legalOwnerId:null,effectiveControllerId:null}))
 const climates={farm:{annualTemperatureC:20,annualPrecipitationMm:2000},mine:{annualTemperatureC:35,annualPrecipitationMm:0}}
 const geo={earth:{source:'merchant-facility-fixture',tiles,regions:[{id:'r',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}}
 const options={activeTiles:2,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',warehouseProcurementPolicy:'warehouses',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',toolEconomyPolicy:'durable',facilityEconomyPolicy:'expandable',merchantFacilityPolicy:'merchant',toolPreorderPolicy:policy}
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

test('prepaid order pays actual advance, reserves rest and delivers or returns unused escrow',()=>{
 const {state,geo}=fixture();let a=state,e
 const results=[]
 for(let y=1;y<=4;y++){
  a=advanceScenarioState(a,geo,1,{onEmergence:x=>e=x})
  validateToolPreorders(a.world,a.ledgerCheckpoint.state,'prepaid');validateMerchantFacilities(a.world,a.ledgerCheckpoint.state,'merchant');validateToolEconomy(a.world,a.ledgerCheckpoint.state,'durable')
  assert.equal(e.purchasingPower.reconciled,true)
  const orders=a.world.toolPreorders,settlements=a.world.toolPreorderSettlements,project=a.world.merchantFacilityProjects[0],escrow=a.ledgerCheckpoint.state.industrialInventory.get(toolOrderEscrow('farm'))
  results.push({year:y,orders,settlements,project,escrow,food:tile(a,'mine').annualFoodEvidence,shipments:a.world.toolShipments})
  assert.equal(escrow,orders.filter(o=>o.buyer==='farm').reduce((n,o)=>n+o.escrow,0))
  if(y===1){assert.ok(orders.length);assert.ok(orders[0].advance>0);assert.ok(project);assert.equal(project.preorderId,orders[0].id);a=decodeAnnualCheckpoint(encodeAnnualCheckpoint(a))}
 }
 console.log(JSON.stringify({toolPreorderControlled:results}))
 assert.equal(results[1].settlements[0].delivered,2);assert.equal(results[1].settlements[0].refund,0)
 assert.equal(results[2].settlements[0].delivered,2);assert.equal(results[2].settlements[0].refund,125);assert.equal(results[2].settlements[0].lostAdvance,100);assert.equal(results[2].escrow,0);assert.equal(results[2].orders.length,0)
 const forged=structuredClone(a);forged.ledgerCheckpoint.state.industrialInventory.set(toolOrderEscrow('farm'),999999);assert.throws(()=>encodeAnnualCheckpoint(forged))
})
test('food shortage and absent discretionary purchasing power do not generate an order',()=>{
 const {state,geo}=fixture(0);const s=structuredClone(state.ledgerCheckpoint.state)
 s.industrialInventory.set('goods:farm',0);state.ledgerCheckpoint=new ConservationLedger(s).checkpoint()
 const a=advanceScenarioState(state,geo,1)
 assert.equal(a.world.toolPreorders.length,0);assert.equal(a.ledgerCheckpoint.state.industrialInventory.get(toolOrderEscrow('farm')),0)
})

test('a real reachable producer can accept a paid order even with no previous spot transaction',()=>{
 const {state}=fixture(0),w=state.world,snapshot=state.ledgerCheckpoint.state
 const toolPlan={shipments:[],preorderSettlements:[],rows:new Map([['farm',{unfilled:4,demand:4,closing:0,closingMetal:0}],['mine',{unfilled:1,demand:1,closing:0,closingMetal:0}]])}
 const food=new Map([['farm',{harvest:1000000000,openingPopulation:100,unmet:0}],['mine',{harvest:0,openingPopulation:100,unmet:79200000}]]),priceQuotes=new Map(ids.map(id=>[id,{foodQuote:1}]))
 const p=planToolPreorders(w,snapshot,{toolPlan,food,priceQuotes,dailyEnergy:2200})
 assert.equal(p.orders.length,1);const o=p.orders[0];assert.equal(o.source,'mine');assert.equal(o.quantity,2);assert.equal(o.advance,200);assert.equal(o.escrow,250)
 assert.equal(p.next.industrialInventory.get('goods:mine'),200);assert.equal(p.next.industrialInventory.get('goods:farm'),49550);assert.equal(p.next.industrialInventory.get(toolOrderEscrow('farm')),250);assert.equal(p.next.industrialInventory.get('merchant-capital:farm'),0)
})
