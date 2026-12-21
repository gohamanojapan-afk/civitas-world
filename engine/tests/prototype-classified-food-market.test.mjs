import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createClassifiedFoodMarket,foodMarketSettings,oneFoodLot,validateClassifiedFoodMarket} from '../../controller/prototype-classified-food-market.mjs'
import {climateOpening,foodClimateReference} from '../../controller/prototype-food-climate.mjs'
import {advanceFoodClassification,validateFoodClassification,initializeFoodClassification} from '../../controller/prototype-food-classification.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
const ids=['origin','buyer'],prior=(quotes)=>({classes:quotes.map(quote=>({quote}))})
function controlled(){
 const c=foodClimateReference({climate:{annualTemperatureC:0,annualPrecipitationMm:0},surfaceFractions:{landFraction:1}})
 const tiles=ids.map(id=>({id,foodClimate:c,classifiedFoodMarketEvidence:prior(id==='origin'?[.25,.8,.9,1.5,1.5,2]:[3,5,3,5,3,5])}))
 const ledger=new ConservationLedger({population:new Map(ids.map(id=>[id,10])),food:new Map([['origin',12000000],['buyer',0]]),inTransit:new Map([['escrow',0]]),reserves:new Map(),industrialInventory:new Map([['goods:origin',0],['goods:buyer',1000]]),accounts:new Map()})
 const world={year:1,tiles,prototypeGoodsScale:100,prototypeFoodClimate:{version:1},prototypeFoodClassification:{version:1,food:[{id:'origin',kcal:[4000000,4000000,2000000,0,2000000,0]}],inTransit:[]},prototypeClassifiedFoodMarket:foodMarketSettings(),prototypeFoodCommerce:{maxKcalPerGoods:1000000},prototypeRegionalPrices:{speed:.5,inventoryWeight:.2,transactionWeight:.15,minPrice:.125,maxPrice:8}}
 const before=ledger.snapshot(),opening=climateOpening(world,before),operations=[],quotes=new Map([['origin',{demand:5000000,forecast:0,foodQuote:1}],['buyer',{demand:5000000,forecast:0,foodQuote:2}]])
 return {world,ledger,before,opening,operations,quotes}
}
test('actual cheap available lots selected, then alternate class when exhausted; no expensive premium when underfed',()=>{
 const {world,ledger,before,opening,operations,quotes}=controlled(),m=createClassifiedFoodMarket(world,opening.ledger,quotes,operations)
 const args={surplus:5000000,demand:5000000,buyerNeed:5000000,capacity:5000000,availableGoods:1000,feeGoods:0,transportQuote:0}
 const p=m.direct(world.tiles[0],world.tiles[1],args)
 assert.equal(p.foodClass,0);assert.ok(p.amount>0)
 const lots=oneFoodLot(p.foodClass,p.amount)
 operations.push({kind:'dispatchFood',from:'origin',to:'escrow',amount:p.amount,foodLots:lots},{kind:'deliverFood',from:'escrow',to:'buyer',amount:p.amount,foodLots:lots},{kind:'moveIndustrialStock',from:'goods:buyer',to:'goods:origin',amount:p.goods})
 m.record('origin','buyer',p.foodClass,p.amount,p.goods,p.goods)
 const another=m.direct(world.tiles[0],world.tiles[1],args);assert.notEqual(another.foodClass,0)
 ledger.commit('test',[...opening.operations,...operations]);const next=advanceFoodClassification(world,before,[...opening.operations,...operations],ledger.snapshot())
 assert.deepEqual(next.food.find(r=>r.id==='buyer').kcal,lots)
 assert.equal(m.rows.get('origin').classes[0].sold,p.amount)
 assert.ok(m.direct(world.tiles[0],world.tiles[1],{...args,availableGoods:0}).amount===0)
 console.log(JSON.stringify({classifiedControlled:{selected:p,alternate:another,quotes:world.tiles.map(t=>({id:t.id,quotes:m.rows.get(t.id).classes.map(x=>x.quote)}))}}))
})
test('premium demand is a funded substitution only after predicted nutrition need is covered',()=>{
 const {world,opening,operations,quotes}=controlled()
 quotes.get('buyer').forecast=5000000 // supply must be actual class forecast from last production
 world.tiles[1].annualFoodClimateEvidence={harvest:[0,0,5000000,0,0,0]}
 const m=createClassifiedFoodMarket(world,opening.ledger,quotes,operations),n=m.premiumDemand('buyer',0)
 assert.equal(n,500000);assert.equal(m.premiumDemand('buyer',1),0)
 const offers=m.offers(world.tiles[0],world.tiles[1],{surplus:5000000,demand:0,buyerNeed:0,availableGoods:1000})
 assert.ok(offers.length>0);assert.ok(offers.every(o=>o.index%2===1&&o.demand<=n))
 const poor=createClassifiedFoodMarket(world,{...opening.ledger,industrialInventory:new Map([['goods:origin',0],['goods:buyer',0]])},quotes,[])
 assert.equal(poor.premiumDemand('buyer',0),0)
})
test('classified annual world reconciles actual trade, labor and stock, persists checkpoint',()=>{
 const tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.01,regionId:'r',neighbors:ids.filter(x=>x!==id),legalOwnerId:null,effectiveControllerId:null}))
 const climates={origin:{annualTemperatureC:20,annualPrecipitationMm:2000},buyer:{annualTemperatureC:35,annualPrecipitationMm:0}}
 const geo={earth:{source:'classified-market-fixture',tiles,regions:[{id:'r',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}}
 const settings={activeTiles:2,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',warehouseProcurementPolicy:'warehouses',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only',foodClassificationPolicy:'climate',foodMarketPolicy:'classified'}
 let s=initializeScenarioState(geo,settings)
 const opening=structuredClone(s.ledgerCheckpoint.state);opening.food.set('origin',400000000);opening.industrialInventory.set('goods:buyer',50000)
 s.ledgerCheckpoint=new ConservationLedger(opening).checkpoint();delete s.world.prototypeFoodClassification;initializeFoodClassification(s.world,opening)
 let trades=0
 for(let y=1;y<=10;y++){
  s=advanceScenarioState(s,geo,1)
  validateClassifiedFoodMarket(s.world,'classified');validateFoodClassification(s.world,s.ledgerCheckpoint.state,'climate')
  trades+=s.world.tiles.reduce((n,t)=>n+t.classifiedFoodMarketEvidence.classes.reduce((v,x)=>v+x.sold,0),0)
  if(y===5)s=decodeAnnualCheckpoint(encodeAnnualCheckpoint(s))
 }
 assert.ok(trades>0)
 const bad=structuredClone(s);bad.world.tiles[0].classifiedFoodMarketEvidence.classes[2].sold++
 assert.throws(()=>encodeAnnualCheckpoint(bad),/classified settlement mismatch/)
 console.log(JSON.stringify({classifiedAnnual:{years:s.world.year,trades,population:[...s.ledgerCheckpoint.state.population.values()].reduce((a,b)=>a+b,0)}}))
})
