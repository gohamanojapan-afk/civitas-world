import {advanceFoodClassification,validateFoodClassification} from '../../controller/prototype-food-classification.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {createWarehouseMarket,warehouseSettings,warehouseStockId,applyWarehouseMarket,validateWarehouseMarket} from '../../controller/prototype-warehouse-procurement.mjs'
import {beginPublicFinance,finishPublicFinance,applyPublicFinance,validatePublicFinance,treasuryId} from '../../controller/prototype-public-finance.mjs'
import {merchantAccountId} from '../../controller/prototype-commodity-market.mjs'
import {createCommerceHandling} from '../../controller/prototype-food-commerce.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
const ids=['far','near','need']
function controlled(){
 const tiles=ids.map((id,i)=>({id,areaKm2:100,lat:0,lon:i*.1,neighbors:ids.filter((_,j)=>Math.abs(i-j)===1),legalOwnerId:'nation',effectiveControllerId:'nation',transportRiverIds:[]}))
 const world={year:1,tiles,entities:{nations:[{id:'nation',status:'active'}],populationGroups:ids.map(tileId=>({tileId,cohorts:Array.from({length:76},(_,i)=>i===30?10:0)}))},prototypePublicFinance:{taxRate:.1,grainTaxRate:.25},prototypeGoodsScale:100,prototypeFoodCommerce:{perWorkingAgeKcal:3400000,maxKcalPerGoods:1000000,distanceKmScale:100},prototypeInformalTrade:{transportRate:.1},prototypeWarehouseProcurement:warehouseSettings(),merchantWarehouses:['far','near'].map(siteId=>({siteId,ownerTileId:'far',openedYear:1,capacity:8000000,stock:4000000,bookCost:200}))}
 const ledger=new ConservationLedger({population:new Map(ids.map(id=>[id,10])),food:new Map([['far',1000000],['near',1000000],['need',0]]),inTransit:new Map(ids.flatMap(id=>[['barter:'+id,0],[warehouseStockId(id),id==='need'?0:4000000]])),reserves:new Map(),industrialInventory:new Map(ids.flatMap(id=>[['goods:'+id,0],[merchantAccountId(id),id==='far'?1000:0],[treasuryId(id),id==='need'?300:0]])),accounts:new Map()})
 const sn=ledger.snapshot(),food=new Map(sn.food),goods=new Map(sn.industrialInventory),operations=[],usedCapacity=new Map()
 const handling=createCommerceHandling(world,{perWorkingAgeKcal:3400000,distanceKmScale:100}),reserveFor=()=>1000000,predictedNeed=t=>Math.max(0,reserveFor(t)-food.get(t.id)),priceQuotes=new Map(ids.map(id=>[id,{foodQuote:id==='need'?3:.5}]))
 const remainingCapacity=(a,b)=>handling.routeLimit([a.id,b.id]),informalGate=(a,b)=>({reason:a.neighbors.includes(b.id)&&b.neighbors.includes(a.id)?null:'closed'})
 const ctx={food,goods,operations,reserveFor,predictedNeed,priceQuotes,scale:100,handling,usedCapacity,remainingCapacity,informalGate}
 return {world,ledger,ctx}
}
test('public procurement selects closest lower-landed-cost warehouse; actual settlement, spoilage, freight and treasury reconcile',()=>{
 const {world,ledger,ctx}=controlled(),before=ledger.snapshot(),m=createWarehouseMarket(world,before,ctx)
 const publicPlan=beginPublicFinance(world,{...ctx,beforeGrants:m.procure}),p=m.finish(),d=p.shipments[0]
 assert.equal(d.kind,'public');assert.equal(d.donor,'near');assert.equal(d.recipient,'need');assert.equal(d.food,1000000);assert.ok(d.profit>0)
 assert.equal(p.shipments.length,1);assert.equal(publicPlan.rows.get('need').procurementFood,1000000);assert.equal(publicPlan.rows.get('need').procurementPaid,d.payment)
 finishPublicFinance(world,publicPlan,{...ctx,domesticLinks:new Map()})
 ledger.commit('controlled',ctx.operations);world.year++;applyPublicFinance(world,publicPlan);applyWarehouseMarket(world,p)
 for(const t of world.tiles)t.tradeProductEvidence={merchantOpening:ledger.snapshot().industrialInventory.get(merchantAccountId(t.id))}
 validatePublicFinance(world,ledger.snapshot());validateWarehouseMarket(world,ledger.snapshot())
 const after=ledger.snapshot(),total=m=>[...m.values()].reduce((n,v)=>n+v,0),loss=p.warehouses.reduce((n,w)=>n+w.annual.spoilage,0)
 assert.equal(total(before.food)+total(before.inTransit),total(after.food)+total(after.inTransit)+loss)
 assert.equal(total(before.industrialInventory),total(after.industrialInventory))
 assert.equal(after.food.get('need'),1000000);assert.equal(after.inTransit.get(warehouseStockId('near')),2600000)
 assert.equal(after.industrialInventory.get(treasuryId('need')),300-d.payment)
 const bad=structuredClone(world);bad.merchantWarehouses[0].stock++;assert.throws(()=>validateWarehouseMarket(bad,after),/warehouse stock mismatch|warehouse state mismatch/)
 console.log(JSON.stringify({warehouseControlled:{shipment:d,warehouses:p.warehouses,funds:p.funds,remainingTreasury:300-d.payment}}))
})
test('no public purchase without budget, no sale through closed route, and reserve protection',()=>{
 const {world,ledger,ctx}=controlled();ctx.goods.set(treasuryId('need'),0);const m=createWarehouseMarket(world,ledger.snapshot(),ctx)
 beginPublicFinance(world,{...ctx,beforeGrants:m.procure});assert.equal(m.finish().shipments.length,0)
 const x=controlled();x.ctx.informalGate=()=>({reason:'closed'});const blocked=createWarehouseMarket(x.world,x.ledger.snapshot(),x.ctx);beginPublicFinance(x.world,{...x.ctx,beforeGrants:blocked.procure});assert.equal(blocked.finish().shipments.length,0)
})
test('integrated scenario funds warehouse lease and real purchases, retains conserved inventory and resumes checkpoint',()=>{
 const tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.01,regionId:'r',neighbors:ids.filter((_,j)=>Math.abs(i-j)===1),legalOwnerId:null,effectiveControllerId:null}))
 const climates={far:{annualTemperatureC:20,annualPrecipitationMm:2000},near:{annualTemperatureC:35,annualPrecipitationMm:40},need:{annualTemperatureC:40,annualPrecipitationMm:0}}
 const earth={source:'warehouse-fixture',tiles,regions:[{id:'r',tileIds:ids}]}
 const runtime={tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}}
 const adapter={agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}
 const geo={earth,runtime,adapter}
 let s=initializeScenarioState(geo,{activeTiles:3,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',warehouseProcurementPolicy:'warehouses',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only'})
 const opening=structuredClone(s.ledgerCheckpoint.state)
 opening.food.set('far',200000000);opening.industrialInventory.set(merchantAccountId('far'),3000);opening.industrialInventory.set('goods:near',5000);opening.industrialInventory.set('goods:need',5000)
 s.ledgerCheckpoint=new ConservationLedger(opening).checkpoint()
 let purchased=0,sold=0
 for(let y=0;y<10;y++){s=advanceScenarioState(s,geo,1);purchased+=s.world.warehouseEvidence.purchases.reduce((n,v)=>n+v.food,0);sold+=s.world.warehouseEvidence.shipments.reduce((n,v)=>n+v.food,0)}
 assert.ok(purchased>0);assert.ok(sold>0);assert.deepEqual(decodeAnnualCheckpoint(encodeAnnualCheckpoint(s)),s)
 console.log(JSON.stringify({warehouseAnnual:{years:s.world.year,purchased,sold,warehouses:s.world.merchantWarehouses.length,closing:s.world.merchantWarehouses.reduce((n,w)=>n+w.stock,0)}}))
})
test('five-year fixed-price framework reserves physical next-year grain for an actual paid premium; spoilage and strike accounted',()=>{
 const {world,ledger,ctx}=controlled(),m=createWarehouseMarket(world,ledger.snapshot(),ctx)
 const p=beginPublicFinance(world,{...ctx,beforeGrants:m.procure})
 finishPublicFinance(world,p,{...ctx,domesticLinks:new Map()});m.reserveNext(p)
 const first=m.finish(),agreement=first.agreements[0],premium=first.premiums[0]
 assert.equal(first.agreements.length,1);assert.equal(agreement.startYear,3);assert.equal(agreement.endYear,7)
 assert.equal(agreement.quantity,1000000);assert.equal(agreement.strikePayment,70);assert.equal(agreement.reservedQuantity,1000000);assert.equal(premium.premium,4)
 assert.equal(p.rows.get('need').reservationPaid,4)
 ledger.commit('first',ctx.operations);world.year++;applyPublicFinance(world,p);applyWarehouseMarket(world,first)
 for(const t of world.tiles)t.tradeProductEvidence={merchantOpening:ledger.snapshot().industrialInventory.get(merchantAccountId(t.id))}
 validatePublicFinance(world,ledger.snapshot());validateWarehouseMarket(world,ledger.snapshot())
 // Consumption of the previously delivered grain generates a new shortage.
 ledger.commit('consumption',[{kind:'consumeFood',source:'need',amount:1000000}])
 const sn=ledger.snapshot(),food=new Map(sn.food),goods=new Map(sn.industrialInventory),operations=[],usedCapacity=new Map(),handling=createCommerceHandling(world,{perWorkingAgeKcal:3400000,distanceKmScale:100})
 const ctx2={...ctx,food,goods,operations,usedCapacity,handling,predictedNeed:t=>Math.max(0,1000000-food.get(t.id)),remainingCapacity:(a,b)=>handling.routeLimit([a.id,b.id]),priceQuotes:new Map(ids.map(id=>[id,{foodQuote:id==='need'?3:1.5}]))}
 const next=createWarehouseMarket(world,sn,ctx2),fiscal=beginPublicFinance(world,{...ctx2,beforeGrants:next.procure})
 finishPublicFinance(world,fiscal,{...ctx2,domesticLinks:new Map()});next.reserveNext(fiscal);const plan=next.finish()
 const call=plan.calls.find(c=>c.agreementId===agreement.id),d=plan.shipments.find(v=>v.agreementId===agreement.id)
 assert.equal(call.reservedOpening,1000000);assert.equal(call.surviving,900000);assert.equal(d.food,900000);assert.equal(d.payment,63);assert.equal(call.delivered,900000)
 ledger.commit('next',operations);world.year++;applyPublicFinance(world,fiscal);applyWarehouseMarket(world,plan)
 for(const t of world.tiles)t.tradeProductEvidence={merchantOpening:ledger.snapshot().industrialInventory.get(merchantAccountId(t.id))}
 validatePublicFinance(world,ledger.snapshot());validateWarehouseMarket(world,ledger.snapshot())
 console.log(JSON.stringify({warehouseOption:{agreement,premium,call,delivery:d,nextPremium:plan.premiums.find(x=>x.agreementId===agreement.id)}}))
})

test('climate-managed warehouse loses exact preservation lots, not a uniform fraction',()=>{
 const {world,ledger,ctx}=controlled()
 world.prototypeFoodClimate={version:1}
 for(const t of world.tiles)t.foodClimate={temperatureC:35,precipitationMm:t.id==='near'?0:1500,moisture:t.id==='near'?0:1,aquaticAccess:0,dryingSuitability:t.id==='near'?1:0}
 world.prototypeFoodClassification={version:1,food:['far','near'].map(id=>({id,kcal:[0,0,1000000,0,0,0]})),inTransit:['far','near'].map(siteId=>({id:warehouseStockId(siteId),kcal:[1000000,0,1000000,0,2000000,0]}))}
 const m=createWarehouseMarket(world,ledger.snapshot(),ctx),p=m.finish()
 const far=p.warehouses.find(w=>w.siteId==='far'),near=p.warehouses.find(w=>w.siteId==='near')
 assert.ok(far.annual.spoilage>near.annual.spoilage)
 for(const w of [far,near]){
  const op=ctx.operations.find(o=>o.kind==='loseFoodInTransit'&&o.source===warehouseStockId(w.siteId))
  assert.equal(op.foodLots.reduce((sum,n)=>sum+n,0),w.annual.spoilage)
  assert.ok(op.foodLots[0]>op.foodLots[2]);assert.ok(op.foodLots[2]>op.foodLots[4])
 }
 const opening=ledger.snapshot();ledger.commit('warehouse-climate',ctx.operations)
 const classified=advanceFoodClassification(world,opening,ctx.operations,ledger.snapshot());validateFoodClassification({prototypeFoodClassification:classified},ledger.snapshot())
})
