import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {localIncomeId,localIncomeSectors,localLaborBudget,takeLocalLabor,householdFarmArea,localHouseholdOrders,planLocalHouseholdEconomy,applyLocalHouseholdEvidence,validateLocalHouseholdEconomy,localMarketAttraction} from '../../controller/prototype-household-economy.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
const policy={retailRate:.1,retailKcalPerWorker:10000000,serviceDaysPerResident:2,serviceGoodsPerDay:.01,goodsUsePerResident:.005}
const inputs={foodConsumed:10000000,localHarvestConsumed:8000000,population:100,liquidity:2000,unmet:0,reserve:200,workers:5,quote:1,baseLot:1000000,scale:100,policy}
test('local retail activity follows actual food consumption; no demand without liquidity or labor',()=>{
 const actual=localHouseholdOrders(inputs)
 assert.equal(actual.foodMarketed,8000000);assert.equal(actual.retailFoodHandled,10000000);assert.equal(actual.farmPay,800);assert.equal(actual.retailPay,100);assert.equal(actual.retailWorkers,1);assert.equal(actual.serviceDays,200);assert.equal(actual.goodsUse,50);assert.equal(actual.servicePay,200)
 assert.equal(localHouseholdOrders({...inputs,liquidity:0}).total,0)
 const noFood=localHouseholdOrders({...inputs,foodConsumed:0,localHarvestConsumed:0,unmet:1});assert.equal(noFood.total,0);assert.equal(noFood.goodsUse,0)
 const hungry=localHouseholdOrders({...inputs,unmet:1});assert.equal(hungry.foodMarketed,8000000);assert.equal(hungry.serviceDays,0);assert.equal(hungry.goodsUse,0)
 const expensive=localHouseholdOrders({...inputs,quote:8});assert.ok(expensive.retailFoodHandled<actual.retailFoodHandled);assert.equal(expensive.serviceDays,0)
 const noLabor=localHouseholdOrders({...inputs,workers:0});assert.equal(noLabor.retailPay,0);assert.equal(noLabor.serviceDays,0)
 const reserve=localHouseholdOrders({...inputs,reserve:2000});assert.equal(reserve.serviceDays,0);assert.equal(reserve.goodsUse,0)
 assert.ok(actual.total+actual.goodsUse<=inputs.liquidity)
})
test('transport consumes shared workers and growing harvest releases farm labor without exceeding land',()=>{
 const tiles=[{id:'a'},{id:'b'},{id:'c'}],groups=tiles.map(t=>({tileId:t.id,cohorts:Array.from({length:76},(_,i)=>i===30?5:0)}))
 const w={tiles,entities:{populationGroups:groups},prototypeFoodCommerce:{perWorkingAgeKcal:120000}}
 const l=localLaborBudget(w,groups,[{donor:'a',recipient:'c',routeTileIds:['a','b','c'],food:120000}])
 assert.equal(l.get('b').transport,2);takeLocalLabor(l.get('b'),'farm',2);assert.throws(()=>takeLocalLabor(l.get('b'),'industry',2),/shared local labor/)
 const tile={environment:{cultivatedKm2:1},annualFoodEvidence:{harvest:1000,exports:0}}
 assert.equal(householdFarmArea(tile,10,200,.005,100),.75)
 assert.equal(householdFarmArea(tile,.1,200,.005,100),.1)
})
test('actual local payment transfers clear once, with only material consumption reducing household stock',()=>{
 const world={year:1,tiles:[{id:'a'},{id:'b'}],entities:{populationGroups:['a','b'].map(id=>({tileId:id,cohorts:Array.from({length:76},(_,i)=>i===30?10:0)}))},prototypeGoodsScale:100,prototypeRegionalPrices:{},prototypeHouseholdEconomy:policy,prototypeFoodCommerce:{perWorkingAgeKcal:120000,forecastShare:.85,maxKcalPerGoods:1000000}}
 const snapshot=new ConservationLedger({population:new Map([['a',100],['b',100]]),food:new Map([['a',100000000],['b',0]]),industrialInventory:new Map(world.tiles.flatMap(t=>[['goods:'+t.id,2000],...localIncomeSectors.map(s=>[localIncomeId(t.id,s),0])])),reserves:new Map(),inTransit:new Map(),accounts:new Map()}).snapshot()
 const food=new Map([['a',{consumed:10000000,harvest:200000000,openingFood:2000000,openingPopulation:100,unmet:0}],['b',{consumed:10000000,harvest:0,openingFood:10000000,openingPopulation:100,unmet:1000000}]]),priceQuotes=new Map([['a',{foodQuote:1}],['b',{foodQuote:1}]])
 const labor=localLaborBudget(world,world.entities.populationGroups,[]),p=planLocalHouseholdEconomy(world,snapshot,{labor,food,priceQuotes,dailyEnergy:2200})
 assert.equal(p.rows.get('a').retailPay,100);assert.equal(p.rows.get('b').farmPay,0);assert.equal(p.rows.get('b').retailPay,100);assert.equal(p.rows.get('b').servicePay,0)
 assert.equal(p.next.industrialInventory.get('goods:a'),1950);assert.equal(p.next.industrialInventory.get('goods:b'),2000)
 assert.deepEqual(p.next.food,snapshot.food)
 for(const t of world.tiles)for(const s of localIncomeSectors)assert.equal(p.next.industrialInventory.get(localIncomeId(t.id,s)),0)
 world.year=2;for(const t of world.tiles)t.annualFoodEvidence=food.get(t.id)
 applyLocalHouseholdEvidence(world,p.rows);validateLocalHouseholdEconomy(world,p.next)
 const bad=structuredClone(world);bad.tiles[0].localEconomyEvidence.retailPay++;assert.throws(()=>validateLocalHouseholdEconomy(bad,p.next))
 console.log(JSON.stringify({householdFixture:p.rows.get('a'),importedFoodFixture:p.rows.get('b')}))
})
// Controlled geography without requiring a downloaded Earth reference.
function syntheticGeography(){
 const tiles=['a','b'].map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.1,regionId:'r',neighbors:[i?'a':'b'],legalOwnerId:null,effectiveControllerId:null}))
 const earth={source:'household-controlled',tiles,regions:[{id:'r',tileIds:['a','b']}]}
 const runtime={tile:()=>({surfaceFractions:{landFraction:1},climate:{annualTemperatureC:20,annualPrecipitationMm:1400}}),reference:{get:()=>null}}
 const adapter={agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:{annualTemperatureC:20}}).potentialYieldPerKm2,temperatureSuitability:1})}
 return {earth,runtime,adapter}
}
test('actual annual controller: productive agriculture releases labor, local market is saved and restored',()=>{
 const geo=syntheticGeography()
 let s=initializeScenarioState(geo,{international:true,communityTrade:true,regionalPricePolicy:'adaptive',settlementGoodsScale:100,householdEconomyPolicy:'circulation',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only'})
 let foodMarketed=0,retailPay=0
 for(let i=0;i<5;i++){s=advanceScenarioState(s,geo,1);const e=s.world.tiles[0].localEconomyEvidence;foodMarketed+=e.foodMarketed;retailPay+=e.retailPay;console.log(JSON.stringify({localYear:s.world.year,farm:e.farm,workforce:e.workforce,foodMarketed:e.foodMarketed,retailPay:e.retailPay,serviceDays:e.serviceDays,goodsUse:e.goodsUse,goodsProduced:e.goodsProduced}))}
 const e=s.world.tiles[0].localEconomyEvidence;assert.ok(e.farm<e.workforce);assert.ok(foodMarketed>0);assert.ok(retailPay>0);assert.ok(s.world.tiles[0].localEconomySectors.retail.formedYear<=5)
 assert.equal(e.farm+e.industry+e.extraction+e.retail+e.services+e.transport+e.remaining,e.workforce)
 validateLocalHouseholdEconomy(s.world,s.ledgerCheckpoint.state);assert.deepEqual(decodeAnnualCheckpoint(encodeAnnualCheckpoint(s)),s)
 console.log(JSON.stringify({localAnnualFixture:{year:s.world.year,population:e.population,workforce:e.workforce,farm:e.farm,retail:e.retail,services:e.services,industry:e.industry,retailPay:e.retailPay,foodMarketed:e.foodMarketed}}))
})

test('migration signal depends on paid work and real food purchasing power, not nominal price or turnover alone',()=>{
 const world={year:2,prototypeHouseholdEconomy:policy,prototypeGoodsScale:100,prototypeFoodCommerce:{maxKcalPerGoods:1000000}}
 const tile={annualFoodEvidence:{demand:79200000,openingPopulation:100,consumed:79200000},localEconomyEvidence:{year:2,workforce:20,retailWorkDays:360,serviceDays:360,retailPay:100,servicePay:100,quote:1}}
 const normal=localMarketAttraction(world,tile);assert.ok(normal>0)
 const high=structuredClone(tile);high.localEconomyEvidence.quote=8;assert.ok(localMarketAttraction(world,high)<normal)
 const hungry=structuredClone(tile);hungry.annualFoodEvidence.consumed=0;assert.equal(localMarketAttraction(world,hungry),0)
 const noJobs=structuredClone(tile);noJobs.localEconomyEvidence.retailWorkDays=0;noJobs.localEconomyEvidence.serviceDays=0;assert.equal(localMarketAttraction(world,noJobs),0)
})
