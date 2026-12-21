import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {initializeFoodClassification,validateFoodClassification,advanceFoodClassification,foodClassificationTotals} from '../../controller/prototype-food-classification.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
const ledger=()=>new ConservationLedger({population:new Map([['a',1],['b',1]]),food:new Map([['a',210],['b',0]]),inTransit:new Map([['warehouse',60],['shipment',0]]),reserves:new Map(),accounts:new Map()})
test('legacy stock is classified exactly once as ordinary B, including merchant warehouses',()=>{
 const l=ledger().snapshot(),w={}
 initializeFoodClassification(w,l)
 assert.deepEqual(foodClassificationTotals(w),{food:[0n,0n,210n,0n,0n,0n],inTransit:[0n,0n,60n,0n,0n,0n]})
 assert.throws(()=>initializeFoodClassification(w,l),/already initialized/)
 assert.throws(()=>validateFoodClassification(w,l,'legacy'),/mismatch/)
 const bad=structuredClone(w);bad.prototypeFoodClassification.food[0].kcal[2]--
 assert.throws(()=>validateFoodClassification(bad,l,'graded'),/total mismatch/)
 const missing=structuredClone(w);missing.prototypeFoodClassification.inTransit=[]
 assert.throws(()=>validateFoodClassification(missing,l),/missing classified/)
 const duplicate=structuredClone(w);duplicate.prototypeFoodClassification.food.push(duplicate.prototypeFoodClassification.food[0])
 assert.throws(()=>validateFoodClassification(duplicate,l),/invalid classified/)
})
test('mixed lots retain preservation and quality across dispatch, warehouse release, losses and consumption',()=>{
 const l=ledger(),before=l.snapshot(),w={prototypeFoodClassification:{version:1,food:[{id:'a',kcal:[10,20,30,40,50,60]}],inTransit:[{id:'warehouse',kcal:[0,0,0,0,0,60]}]}}
 const original=structuredClone(w)
 const ops=[{kind:'dispatchFood',from:'a',to:'shipment',amount:35},{kind:'loseFoodInTransit',source:'shipment',amount:5},{kind:'deliverFood',from:'shipment',to:'b',amount:30},{kind:'deliverFood',from:'warehouse',to:'b',amount:20},{kind:'recordHarvest',source:'b',amount:15},{kind:'discardFood',source:'b',amount:5},{kind:'consumeFood',source:'b',amount:25}]
 l.commit('year',ops)
 const next=advanceFoodClassification(w,before,ops,l.snapshot())
 assert.deepEqual(w,original)
 assert.deepEqual(next.food,[{id:'a',kcal:[0,0,25,40,50,60]},{id:'b',kcal:[0,0,15,0,0,20]}])
 assert.deepEqual(next.inTransit,[{id:'warehouse',kcal:[0,0,0,0,0,40]}])
 assert.deepEqual(foodClassificationTotals({prototypeFoodClassification:next}),{food:[0n,0n,40n,40n,50n,80n],inTransit:[0n,0n,0n,0n,0n,40n]})
 // Closing aggregate: 270 + 15 - 5 - 5 - 25 = 250.
 assert.equal([...l.snapshot().food.values(),...l.snapshot().inTransit.values()].reduce((a,b)=>a+b,0),250)
 validateFoodClassification({prototypeFoodClassification:next},l.snapshot(),'graded')
})
test('graded annual controller is numerically identical to legacy, persists six buckets and rejects incorrect state',()=>{
 const ids=['a','b','c'],tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.01,regionId:'r',neighbors:ids.filter((_,j)=>Math.abs(i-j)===1),legalOwnerId:null,effectiveControllerId:null}))
 const climates={a:{annualTemperatureC:20,annualPrecipitationMm:2000},b:{annualTemperatureC:35,annualPrecipitationMm:40},c:{annualTemperatureC:40,annualPrecipitationMm:0}}
 const geo={earth:{source:'graded-fixture',tiles,regions:[{id:'r',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}}
 const settings={activeTiles:3,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',warehouseProcurementPolicy:'warehouses',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only'}
 let legacy=initializeScenarioState(geo,settings),graded=initializeScenarioState(geo,{...settings,foodClassificationPolicy:'graded'})
 // Explicit identical test endowments; rebuild the classified opening
 // once from exact legacy stocks before the first simulated year.
 for(const s of [legacy,graded]){
  const opening=structuredClone(s.ledgerCheckpoint.state);opening.food.set('a',200000000);opening.industrialInventory.set('merchant-capital:a',3000);opening.industrialInventory.set('goods:b',5000);opening.industrialInventory.set('goods:c',5000)
  s.ledgerCheckpoint=new ConservationLedger(opening).checkpoint()
  if(s===graded){delete s.world.prototypeFoodClassification;initializeFoodClassification(s.world,opening)}
 }
 for(let y=1;y<=10;y++){
  legacy=advanceScenarioState(legacy,geo,1);graded=advanceScenarioState(graded,geo,1)
  assert.deepEqual(graded.ledgerCheckpoint,legacy.ledgerCheckpoint)
  const other=structuredClone(graded.world);delete other.prototypeFoodClassification;assert.deepEqual(other,legacy.world)
  validateFoodClassification(graded.world,graded.ledgerCheckpoint.state,'graded')
  if(y===5)graded=decodeAnnualCheckpoint(encodeAnnualCheckpoint(graded))
 }
 assert.deepEqual(decodeAnnualCheckpoint(encodeAnnualCheckpoint(graded)),graded)
 const bad=structuredClone(graded);bad.world.prototypeFoodClassification.food.push({id:'unknown',kcal:[0,0,1,0,0,0]})
 assert.throws(()=>encodeAnnualCheckpoint(bad),/invalid classified/)
 const totals=foodClassificationTotals(graded.world)
 assert.ok(totals.food[2]+totals.inTransit[2]>0n)
 for(const v of [totals.food,totals.inTransit])assert.ok(v.every((n,i)=>i===2||n===0n))
 console.log(JSON.stringify({classificationControlled:{years:graded.world.year,population:[...graded.ledgerCheckpoint.state.population.values()].reduce((a,b)=>a+b,0),residentKcal:totals.food[2].toString(),transitKcal:totals.inTransit[2].toString(),identical:true}}))
})
