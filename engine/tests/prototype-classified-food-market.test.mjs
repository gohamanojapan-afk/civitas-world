import {test} from 'node:test'
import {conservativeCropAreaCap,harvestPreserved} from '../../controller/prototype-productive-labor.mjs'
import {auditPurchasingPower} from '../../controller/prototype-purchasing-power-audit.mjs'
import assert from 'node:assert/strict'
import {createClassifiedFoodMarket,foodMarketSettings,oneFoodLot,validateClassifiedFoodMarket} from '../../controller/prototype-classified-food-market.mjs'
import {climateOpening,foodClimateReference} from '../../controller/prototype-food-climate.mjs'
import {advanceFoodClassification,validateFoodClassification,initializeFoodClassification} from '../../controller/prototype-food-classification.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {commitAnnualTileAgriculture} from '../../controller/annual-tile-agriculture.mjs'
import {initializeScenarioState,advanceScenarioState,planScenarioYear} from '../../controller/prototype-core.mjs'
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

test('harvest market sells actual standard food in first year without opening inventory, and persists',()=>{
 const tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.01,regionId:'r',neighbors:ids.filter(x=>x!==id),legalOwnerId:null,effectiveControllerId:null}))
 const climates={origin:{annualTemperatureC:20,annualPrecipitationMm:2000},buyer:{annualTemperatureC:35,annualPrecipitationMm:0}}
 const geo={earth:{source:'classified-market-fixture',tiles,regions:[{id:'r',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:id==='origin'?{landFraction:.75,lakeFraction:.25}:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}}
 const settings={activeTiles:2,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',warehouseProcurementPolicy:'warehouses',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal'}
 let s=initializeScenarioState(geo,settings)
 const opening=structuredClone(s.ledgerCheckpoint.state);for(const id of ids)opening.food.set(id,0);opening.industrialInventory.set('goods:buyer',50000)
 s.ledgerCheckpoint=new ConservationLedger(opening).checkpoint();delete s.world.prototypeFoodClassification;initializeFoodClassification(s.world,opening)
 const legacy=structuredClone(s);legacy.scenario.settings.foodMarketPolicy='classified';legacy.world.prototypeClassifiedFoodMarket=foodMarketSettings()
 const control=advanceScenarioState(legacy,geo,1),controlBuyer=control.world.tiles.find(t=>t.id==='buyer')
 assert.equal(controlBuyer.annualFoodEvidence.consumed,0)
 const poor=structuredClone(s),poorOpening=structuredClone(opening);poorOpening.industrialInventory.set('goods:buyer',0);poor.ledgerCheckpoint=new ConservationLedger(poorOpening).checkpoint()
 const poorControl=structuredClone(poor);poorControl.scenario.settings.foodMarketPolicy='classified';poorControl.world.prototypeClassifiedFoodMarket=foodMarketSettings()
 const unfunded=planScenarioYear(poor,geo),unfundedControl=planScenarioYear(poorControl,geo)
 assert.deepEqual(unfunded.requests.map(r=>r.input.area),unfundedControl.requests.map(r=>r.input.area))
 assert.ok(!unfunded.transfers.some(op=>op.kind==='dispatchFood'))
 let poorAudit,richAudit,richPower,poorPower
 const poorResult=advanceScenarioState(poor,geo,1,{onEmergence:e=>{poorAudit=e.harvestMarket;poorPower=e.purchasingPower}})
 assert.equal(poorAudit.deficitTiles,1);assert.equal(poorAudit.opportunities,1)
 assert.equal(poorAudit.overlappingBlockers['no-payment-goods'],1)
 assert.equal(poorAudit.deficitNoGoodsTiles,1);assert.equal(poorAudit.actualKcal,'0')
 assert.equal(poorResult.world.tiles.find(t=>t.id==='buyer').annualFoodEvidence.consumed,0)
 const audited=advanceScenarioState(s,geo,1,{onEmergence:e=>{richAudit=e.harvestMarket;richPower=e.purchasingPower}})
 assert.equal(richAudit.readyBorders,1);assert.equal(richAudit.firstBlock.ready,1)
 assert.equal(richAudit.actualKcal,'27200000');assert.equal(richAudit.remainingDeficitKcal,'52000000')
 const richBuyer=richPower.cohorts.find(c=>c.name==='adjacent-deficit')
 assert.equal(richPower.reconciled,true);assert.equal(richBuyer.opening,'50000')
 assert.equal(richBuyer.stages.find(x=>x.name==='harvest-private-commerce').paid,'1821')
 assert.equal(richBuyer.stages.find(x=>x.name==='harvest-private-commerce').closing,'48179')
 assert.equal(poorPower.cohorts.find(c=>c.name==='adjacent-deficit').stages.find(x=>x.name==='harvest-private-commerce').opening,'0')

 const unaudited=advanceScenarioState(s,geo,1)
 assert.deepEqual(audited,unaudited)
 console.log(JSON.stringify({harvestControlled:{poor:poorAudit,rich:richAudit}}))

 const planned=planScenarioYear(s,geo);assert.ok(planned.transfers.some(op=>op.kind==='dispatchFood'))
 const forged=structuredClone(planned.transfers);forged.find(op=>op.kind==='dispatchFood').amount++
 assert.throws(()=>commitAnnualTileAgriculture(s,s.world.year,planned.requests,forged,planned.economy,planned.environment,planned.dynamics,planned.populationPlan,planned.socialPolicy),/unverified barter/)
 let trades=0
 for(let y=1;y<=10;y++){
  s=advanceScenarioState(s,geo,1)
  validateClassifiedFoodMarket(s.world,'seasonal');validateFoodClassification(s.world,s.ledgerCheckpoint.state,'climate')
  trades+=s.world.tiles.reduce((n,t)=>n+t.classifiedFoodMarketEvidence.classes.reduce((v,x)=>v+x.sold,0),0)
  if(y===1){const origin=s.world.tiles.find(t=>t.id==='origin'),buyer=s.world.tiles.find(t=>t.id==='buyer');console.log(JSON.stringify({firstHarvestTrade:{sold:origin.classifiedFoodMarketEvidence.classes.map(x=>x.harvestSold),buyer:buyer.annualFoodEvidence,origin:origin.annualFoodEvidence,transportWorkers:[origin.localEconomyEvidence.transport,buyer.localEconomyEvidence.transport]}}));assert.ok(origin.classifiedFoodMarketEvidence.classes[0].harvestSold>0);assert.equal(buyer.annualFoodEvidence.imports,27200000);assert.equal(buyer.annualFoodEvidence.consumed,27200000);assert.equal(buyer.annualFoodEvidence.unmet,52000000);assert.equal(origin.annualFoodEvidence.unmet,0);assert.equal(buyer.localEconomyEvidence.transport,8);assert.equal(origin.localEconomyEvidence.transport,8);assert.equal(origin.annualFoodEvidence.harvest,origin.annualFoodEvidence.consumed+origin.annualFoodEvidence.exports+origin.annualFoodEvidence.discarded+s.ledgerCheckpoint.state.food.get('origin'))}
  if(y===5)s=decodeAnnualCheckpoint(encodeAnnualCheckpoint(s))
 }
 assert.ok(trades>0)
 const bad=structuredClone(s);bad.world.tiles[0].classifiedFoodMarketEvidence.classes[2].sold++
 assert.throws(()=>encodeAnnualCheckpoint(bad),/classified settlement mismatch/)
 console.log(JSON.stringify({classifiedAnnual:{years:s.world.year,trades,population:[...s.ledgerCheckpoint.state.population.values()].reduce((a,b)=>a+b,0)}}))
})

test('purchasing-power reconciliation distinguishes relocated assets, real production and material use',()=>{
 const world={tiles:ids.map(id=>({id})),prototypeGoodsScale:100}
 const before={industrialInventory:new Map([['goods:origin',100],['goods:buyer',50],['public-treasury:buyer',0],['local-income:farm:origin',0]])}
 const ledger=new ConservationLedger({population:new Map(),food:new Map(),inTransit:new Map(),reserves:new Map(),accounts:new Map(),...before})
 const stages=[
 {name:'opening-public',operations:[{kind:'moveIndustrialStock',from:'goods:buyer',to:'public-treasury:buyer',amount:20}]},
 {name:'harvest-private-commerce',operations:[{kind:'moveIndustrialStock',from:'goods:buyer',to:'goods:origin',amount:30}]},
 {name:'industry-production',operations:[{kind:'industrialStockFlow',source:'goods:buyer',produced:15,consumed:0,discarded:0}]},
 {name:'household',operations:[{kind:'moveIndustrialStock',from:'goods:origin',to:'local-income:farm:origin',amount:25},{kind:'moveIndustrialStock',from:'local-income:farm:origin',to:'goods:origin',amount:25},{kind:'industrialStockFlow',source:'goods:buyer',produced:0,consumed:5,discarded:0}]}
 ]
 ledger.commit('test',stages.flatMap(s=>s.operations))
 const selection={adjacent:['buyer'],deficit:['buyer'],surplus:['origin'],deficitGoods:'30'}
 const a=auditPurchasingPower(world,before,ledger.snapshot(),stages,selection),b=a.cohorts.find(c=>c.name==='adjacent-deficit'),o=a.cohorts.find(c=>c.name==='surplus')
 assert.equal(b.closing,'10');assert.equal(b.annual.produced,'15');assert.equal(b.annual.consumed,'5');assert.equal(b.annual.paid,'50');assert.equal(b.institutionClosing['public-treasury'],'20')
 assert.equal(b.stages[1].positiveToZero,1);assert.equal(b.stages[2].zeroToPositive,1)
 assert.equal(o.stages.at(-1).paid,'25');assert.equal(o.stages.at(-1).received,'25');assert.equal(o.closing,'130')
 const forged=ledger.snapshot();forged.industrialInventory.set('goods:buyer',11)
 assert.throws(()=>auditPurchasingPower(world,before,forged,stages,selection),/final ledger mismatch/)
})

test('zero-yield crop workers enter physical industry without losing food',()=>{
 const tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.01,regionId:'r',neighbors:ids.filter(x=>x!==id),legalOwnerId:null,effectiveControllerId:null}))
 const climates={origin:{annualTemperatureC:20,annualPrecipitationMm:2000},buyer:{annualTemperatureC:35,annualPrecipitationMm:0}}
 const geo={earth:{source:'classified-market-fixture',tiles,regions:[{id:'r',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:id==='origin'?{landFraction:.75,lakeFraction:.25}:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}}
 const settings={activeTiles:2,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',warehouseProcurementPolicy:'warehouses',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal'}
 let s=initializeScenarioState(geo,settings)
 const opening=structuredClone(s.ledgerCheckpoint.state);for(const id of ids)opening.food.set(id,0);opening.industrialInventory.set('goods:buyer',0)
 s.ledgerCheckpoint=new ConservationLedger(opening).checkpoint();delete s.world.prototypeFoodClassification;initializeFoodClassification(s.world,opening)

 // Synthetic mine explicitly placed in food-poor tile; real geography is
 // not assigned fictitious mines by the conservative labor policy.
 s.world.mineralDeposits[0].tileId='buyer'
 const control=structuredClone(s),optimized=structuredClone(s)
 optimized.scenario.settings.productiveLaborPolicy='conservative'
 optimized.world.prototypeProductiveLabor={version:1,mode:'conservative'}
 const plan=planScenarioYear(optimized,geo),oldPlan=planScenarioYear(control,geo)
 assert.ok(oldPlan.requests.find(r=>r.id==='buyer').input.area>0)
 assert.equal(plan.requests.find(r=>r.id==='buyer').input.area,0)
 assert.equal(plan.productiveLabor.releasedTiles,1)
 assert.equal(plan.productiveLabor.harvestBefore,plan.productiveLabor.harvestAfter)
 let audit
 const a=advanceScenarioState(control,geo,1),b=advanceScenarioState(optimized,geo,1,{onEmergence:x=>{audit=x}})
 const tile=(x,id)=>x.world.tiles.find(t=>t.id===id),av=tile(a,'buyer'),bv=tile(b,'buyer')
 assert.equal(av.annualFoodEvidence.harvest,bv.annualFoodEvidence.harvest)
 assert.equal(bv.localEconomyEvidence.farm,0);assert.ok(bv.localEconomyEvidence.industry>0)
 assert.ok(bv.localEconomyEvidence.goodsProduced>av.localEconomyEvidence.goodsProduced)
 assert.ok(b.ledgerCheckpoint.state.industrialInventory.get('goods:buyer')>0)
 assert.equal(audit.productiveLabor.releasedWorkers,av.localEconomyEvidence.farm)
 const saved=decodeAnnualCheckpoint(encodeAnnualCheckpoint(b))
 const next=advanceScenarioState(saved,geo,1)
 assert.ok(tile(next,'buyer').annualFoodEvidence.imports>0)
 validateClassifiedFoodMarket(next.world,'seasonal');validateFoodClassification(next.world,next.ledgerCheckpoint.state,'climate')
 console.log(JSON.stringify({productiveControlled:{released:plan.productiveLabor.releasedWorkers,harvestBefore:plan.productiveLabor.harvestBefore,harvestAfter:plan.productiveLabor.harvestAfter,control:{farm:av.localEconomyEvidence.farm,industry:av.localEconomyEvidence.industry,goodsProduced:av.localEconomyEvidence.goodsProduced,goods:a.ledgerCheckpoint.state.industrialInventory.get('goods:buyer')},optimized:{farm:bv.localEconomyEvidence.farm,industry:bv.localEconomyEvidence.industry,goodsProduced:bv.localEconomyEvidence.goodsProduced,goods:b.ledgerCheckpoint.state.industrialInventory.get('goods:buyer')},nextYearImports:tile(next,'buyer').annualFoodEvidence.imports}}))
})
test('fixed-basin water cap is conservative; positive rain-only crop stays allocated and loss rolls back',()=>{
 const base={input:{area:1,waterAvailable:100,waterDemand:1000,inputs:{labor:1,seed:1,energy:1,materials:1}},harvest:1000,fishing:0,basinAllocated:true,areaPerWorker:.02}
 assert.deepEqual(conservativeCropAreaCap(base),{area:.1,reason:'fixed-water'})
 assert.equal(conservativeCropAreaCap({...base,basinAllocated:false}),null)
 assert.deepEqual(conservativeCropAreaCap({...base,harvest:4,fishing:4}),{area:0,reason:'zero-crop'})
 const plan=amount=>({harvests:new Map([['x',{amount,fishing:4}]])})
 assert.equal(harvestPreserved(plan(100),plan(99)),false)
 assert.equal(harvestPreserved(plan(100),plan(100)),true)
})
