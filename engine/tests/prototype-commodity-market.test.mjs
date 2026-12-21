import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
import {initializeCommodityMarket,productInventoryEntries,productStockId,planCommodityMarket,applyCommodityMarket,validateCommodityMarket,tradeProductSuitability} from '../../controller/prototype-commodity-market.mjs'
import {localLaborBudget} from '../../controller/prototype-household-economy.mjs'

const names=['a','b','c']
const climates={a:{annualTemperatureC:12,annualPrecipitationMm:800},b:{annualTemperatureC:40,annualPrecipitationMm:1400},c:{annualTemperatureC:38,annualPrecipitationMm:1400}}
function geography(){
 const tiles=names.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.01,regionId:'r',neighbors:names.filter((_,j)=>Math.abs(i-j)===1),legalOwnerId:null,effectiveControllerId:null}))
 const earth={source:'commodity-controlled',tiles,regions:[{id:'r',tileIds:names}]}
 const runtime={tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}}
 const adapter={agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}
 return {earth,runtime,adapter}
}
function fixture(){
 const geo=geography(),world={year:0,tiles:geo.earth.tiles,entities:{populationGroups:names.map(id=>({tileId:id,cohorts:Array.from({length:76},(_,i)=>i===30?100:0)}))},prototypeGoodsScale:100,prototypeHouseholdEconomy:{},prototypeInformalTrade:{frontierTrust:.25},prototypeFoodCommerce:{perWorkingAgeKcal:120000,maxKcalPerGoods:1000000,forecastShare:.85},prototypeCommunityTrade:true}
 initializeCommodityMarket(world,geo.runtime)
 const ledger=new ConservationLedger({population:new Map(names.map(id=>[id,100])),food:new Map(names.map(id=>[id,100000000])),inTransit:new Map(),reserves:new Map(),industrialInventory:new Map([...names.map(id=>['goods:'+id,100000]),...productInventoryEntries(names)]),accounts:new Map()})
 const f=new Map(names.map(id=>[id,{harvest:100000000,openingPopulation:100,unmet:0}]))
 const prices=new Map(names.map(id=>[id,{foodQuote:1}]))
 return {world,ledger,f,prices}
}
function tick(x){
 const {world,ledger,f,prices}=x,old=ledger.snapshot(),labor=localLaborBudget(world,world.entities.populationGroups,[])
 const plan=planCommodityMarket(world,old,{labor,food:f,priceQuotes:prices,dailyEnergy:2200})
 if(plan.operations.length)ledger.commit('year:'+world.year,plan.operations)
 world.year++
 applyCommodityMarket(world,plan)
 for(const t of world.tiles)t.localEconomyEvidence=labor.get(t.id)
 validateCommodityMarket(world,ledger.snapshot())
 return plan
}
test('climate differences create distinct wool, spice and dye suitability',()=>{
 assert.ok(tradeProductSuitability(climates.a).wool>tradeProductSuitability(climates.c).wool)
 assert.ok(tradeProductSuitability({annualTemperatureC:27,annualPrecipitationMm:1200}).spice>tradeProductSuitability(climates.a).spice)
 assert.equal(tradeProductSuitability({annualTemperatureC:20,annualPrecipitationMm:0}).dye,0)
})
test('paid brokered shipment signs a ten-year fixed-price pair; every delivery is real and expires',()=>{
 const x=fixture(),p=tick(x),c=x.world.tradeContracts.find(c=>c.product==='wool'&&c.path.join('')==='abc')
 assert.ok(c,JSON.stringify(p.shipments));assert.equal(c.lifetimeDelivered,0);assert.equal(c.startYear,2);assert.equal(c.endYear,11)
 const original=structuredClone(c)
 for(let year=2;year<=11;year++){
  const p=tick(x),current=x.world.tradeContracts.find(c=>c.id===original.id),shipment=p.shipments.find(s=>s.contractId===original.id)
  assert.equal(current.last.delivered,original.quantity);assert.equal(shipment.buyPrice,original.buyPrice);assert.equal(shipment.sellPrice,original.sellPrice)
  assert.equal(current.status,year===11?'expired':'active')
  console.log(JSON.stringify({year,contract:current.id,quantity:current.last.delivered,due:current.lifetimeDue,delivered:current.lifetimeDelivered,status:current.status}))
 }
 const after=x.world.tradeContracts.find(c=>c.id===original.id)
 assert.equal(after.lifetimeDue,10*original.quantity);assert.equal(after.lifetimeDelivered,after.lifetimeDue)
 const p12=tick(x);assert.ok(!p12.shipments.some(s=>s.contractId===original.id))
})
test('food priority, broken routes and scarce labor prevent actual delivery, never invent payment or stock',()=>{
 const x=fixture();tick(x)
 const c=x.world.tradeContracts.find(c=>c.product==='wool');assert.ok(c)
 const buyer=c.path.at(-1)
 x.f.get(buyer).unmet=100
 tick(x);let v=x.world.tradeContracts.find(v=>v.id===c.id)
 assert.equal(v.last.delivered,0);assert.equal(v.last.reason,'payment')
 x.f.get(buyer).unmet=0
 const t=x.world.tiles.find(t=>t.id===c.path[1]);t.neighbors=[]
 tick(x);v=x.world.tradeContracts.find(v=>v.id===c.id);assert.equal(v.last.delivered,0);assert.equal(v.last.reason,'route')
 assert.equal(v.lifetimeDue,2*c.quantity);assert.equal(v.lifetimeDelivered,0)
 const bad=structuredClone(x.world);bad.tiles[0].tradeProductEvidence.products.wool.closingStock++
 assert.throws(()=>validateCommodityMarket(bad,x.ledger.snapshot()),/commodity stock evidence/)
})
test('real annual controller shares labor, preserves distinct stocks and checkpoint serialization',()=>{
 const geo=geography()
 const settings={activeTiles:3,international:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only'}
 let state=initializeScenarioState(geo,settings),produced=0,shipped=0,contracts=0
 for(let i=0;i<12;i++){state=advanceScenarioState(state,geo,1);for(const t of state.world.tiles){const e=t.localEconomyEvidence;assert.equal(e.transport+e.farm+e.extraction+e.industry+e.commodityProduction+e.commodityTransport+e.retail+e.services+e.remaining,e.workforce);produced+=Object.values(t.tradeProductEvidence.products).reduce((n,p)=>n+p.produced,0)}shipped+=state.world.tradeProductShipments.reduce((n,s)=>n+s.quantity,0);contracts=Math.max(contracts,state.world.tradeContracts.length)}
 assert.ok(produced>0)
 assert.ok(shipped>0)
 assert.ok(contracts>0)
 assert.deepEqual(decodeAnnualCheckpoint(encodeAnnualCheckpoint(state)),state)
 console.log(JSON.stringify({annualIntegration:{year:state.world.year,produced,shipped,contracts,productStocks:names.map(id=>state.ledgerCheckpoint.state.industrialInventory.get(productStockId(id,'wool')))}}))
})
