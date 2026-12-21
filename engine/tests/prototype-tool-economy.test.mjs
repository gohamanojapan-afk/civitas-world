import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {initializeScenarioState,advanceScenarioState,planScenarioYear} from '../../controller/prototype-core.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
import {toolId,wornId,metalId,validateToolEconomy,cropToolFactor,planToolEconomy} from '../../controller/prototype-tool-economy.mjs'
const ids=['farm','mine']
function fixture(){
 const tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.01,regionId:'r',neighbors:ids.filter(x=>x!==id),legalOwnerId:null,effectiveControllerId:null}))
 const climates={farm:{annualTemperatureC:20,annualPrecipitationMm:2000},mine:{annualTemperatureC:35,annualPrecipitationMm:0}}
 const geo={earth:{source:'tools-fixture',tiles,regions:[{id:'r',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}}
 const options={activeTiles:2,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',toolEconomyPolicy:'durable'}
 let state=initializeScenarioState(geo,options)
 state.world.mineralDeposits[0].tileId='mine' // synthetic deposit, not real geography
 const opening=structuredClone(state.ledgerCheckpoint.state);opening.industrialInventory.set('goods:farm',50000);opening.industrialInventory.set('goods:mine',0)
 state.ledgerCheckpoint=new ConservationLedger(opening).checkpoint()
 return {geo,state}
}
const row=(s,id)=>s.world.tiles.find(t=>t.id===id).toolEconomyEvidence
test('funded agricultural order creates actual smelter, smith and carrier jobs and next-year tools',()=>{
 const {geo,state}=fixture()
 const initial=planScenarioYear(state,geo);assert.equal(initial.requests.find(x=>x.id==='farm').input.inputs.materials,.75)
 let audit
 const s=advanceScenarioState(state,geo,1,{onEmergence:x=>audit=x})
 const farm=row(s,'farm'),mine=row(s,'mine')
 assert.ok(farm.bought>0);assert.equal(mine.newKits,farm.bought);assert.equal(farm.paid,mine.received)
 assert.ok(mine.smelters>0&&mine.smiths>0&&mine.carriers>0)
 assert.equal(mine.oreUsed,mine.smelters);assert.equal(s.ledgerCheckpoint.state.industrialInventory.get(toolId('farm')),farm.bought)
 assert.equal(audit.purchasingPower.reconciled,true)
 validateToolEconomy(s.world,s.ledgerCheckpoint.state,'durable')
 const saved=decodeAnnualCheckpoint(encodeAnnualCheckpoint(s)),nextPlan=planScenarioYear(saved,geo)
 assert.ok(nextPlan.requests.find(x=>x.id==='farm').input.inputs.materials>.75)
 const s2=advanceScenarioState(saved,geo,1)
 validateToolEconomy(s2.world,s2.ledgerCheckpoint.state,'durable')
 const bad=structuredClone(s2);row(bad,'mine').metalMade++;assert.throws(()=>encodeAnnualCheckpoint(bad),/tool economy evidence mismatch/)
 console.log(JSON.stringify({toolControlled:{year1:{farm,mine,food:s.world.tiles.map(t=>({id:t.id,...t.annualFoodEvidence}))},year2:{farm:row(s2,'farm'),mine:row(s2,'mine'),food:s2.world.tiles.map(t=>({id:t.id,...t.annualFoodEvidence}))},nextCropFactor:nextPlan.requests.find(x=>x.id==='farm').input.inputs.materials}}))
})
test('wear is physical, repair consumes actual metal and workers, no unfunded orders',()=>{
 const {state}=fixture(),w=state.world
 const snapshot=structuredClone(state.ledgerCheckpoint.state)
 snapshot.industrialInventory.set(toolId('farm'),5);snapshot.industrialInventory.set(metalId('farm'),1);snapshot.industrialInventory.set('goods:farm',0)
 snapshot.industrialInventory.set('ore-stock',10)
 const labor=new Map(ids.map(id=>[id,{remaining:10,toolIndustry:0,toolTransport:0}])),food=new Map(ids.map(id=>[id,{harvest:200000000,unmet:0,openingPopulation:100}]))
 const plan=planToolEconomy(w,snapshot,{labor,food,priceQuotes:new Map(ids.map(id=>[id,{foodQuote:1}])),dailyEnergy:2200,cropWorkers:new Map([['farm',25],['mine',0]]),miningWorkers:new Map()})
 const r=plan.rows.get('farm')
 assert.equal(r.worn,1);assert.equal(r.repaired,1);assert.equal(r.closing,5);assert.equal(r.closingWorn,0);assert.equal(r.closingMetal,0);assert.equal(r.bought,0);assert.equal(r.smiths,1);assert.equal(plan.rows.get('mine').sold,0);assert.equal(plan.next.industrialInventory.get('ore-stock'),10)
 assert.equal(labor.get('farm').remaining,9)
 assert.equal(cropToolFactor(w,snapshot,'farm',25),1)
})
