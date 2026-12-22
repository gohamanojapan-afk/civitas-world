import test from 'node:test'
import assert from 'node:assert/strict'
import {initializeScenarioState,advanceScenarioState,planScenarioYear} from '../../controller/prototype-core.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
import {validateAnnualState} from '../../controller/annual-state-validation.mjs'
import {climateOpening} from '../../controller/prototype-food-climate.mjs'
import {createClassifiedFoodMarket} from '../../controller/prototype-classified-food-market.mjs'
import {createRegionalPriceQuotes} from '../../controller/prototype-regional-prices.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'

function fixture(owned=true){
 const ids=['a','b'],tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.04,regionId:'r',neighbors:ids.filter(x=>x!==id),legalOwnerId:null,effectiveControllerId:null}))
 const climates={a:{annualTemperatureC:20,annualPrecipitationMm:1500},b:{annualTemperatureC:25,annualPrecipitationMm:0}}
 const geo={earth:{source:'merchant-annual-fixture',tiles,regions:[{id:'r',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}}
 const settings={activeTiles:2,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',productiveInvestment:true,foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',quarterlyWorkPolicy:'quarterly',workerMarketPolicy:'competitive',temporaryCargoPolicy:'crews',entrepreneurPolicy:'worker-owned',entrepreneurEquipmentPolicy:'transport',entrepreneurStoragePolicy:'lease',merchantInventoryPolicy:owned?'owned':'legacy',commercePerWorkingAgeKcal:3400000,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,waterSupplyPolicy:'rain-only'}
 return {geo,state:initializeScenarioState(geo,settings)}
}
test('owned empty accounts survive annual planning, exact commits and save/resume without changing resident economy',()=>{
 const a=fixture(),b=fixture(false)
 let owned=a.state,legacy=b.state
 for(let i=0;i<5;i++){
  owned=decodeAnnualCheckpoint(encodeAnnualCheckpoint(owned))
  assert.deepEqual(planScenarioYear(owned,a.geo),planScenarioYear(legacy,b.geo))
  owned=advanceScenarioState(owned,a.geo,1)
  legacy=advanceScenarioState(legacy,b.geo,1)
  assert.deepEqual(owned.world,legacy.world)
  const stock=owned.ledgerCheckpoint.state
  for(const id of ['a','b']){
   assert.equal(stock.food.get('merchant-food:'+id),0)
   assert.equal(stock.inTransit.get('merchant-clearing:'+id),0)
   assert.equal(stock.food.get(id),legacy.ledgerCheckpoint.state.food.get(id))
  }
 }
 validateAnnualState(owned)
})
test('save validator rejects unregistered owner accounts and nonempty merchant clearing',()=>{
 const {state}=fixture()
 for(const [pool,id,value] of [['food','merchant-food:ghost',0],['inTransit','merchant-clearing:ghost',0],['inTransit','merchant-clearing:a',1]]){
  const bad=structuredClone(state)
  bad.ledgerCheckpoint.state[pool].set(id,value)
  assert.throws(()=>validateAnnualState(bad),/merchant/)
 }
 const legacy=fixture(false).state
 legacy.ledgerCheckpoint.state.food.set('merchant-food:a',0)
 assert.throws(()=>validateAnnualState(legacy),/unregistered merchant/)
})
test('classified opening price market reconciles nonzero merchant grain after exact owner-specific spoilage',()=>{
 const {state}=fixture()
 // Isolated stock fixture, not a claim that annual purchasing is connected.
 const before=state.ledgerCheckpoint.state
 before.food.set('a',6000)
 before.food.set('merchant-food:a',5000)
 state.world.prototypeFoodClassification.food=[{id:'a',kcal:[1000,0,5000,0,0,0]},{id:'merchant-food:a',kcal:[0,0,4000,1000,0,0]}]
 const opening=climateOpening(state.world,before),ops=[]
 const quotes=createRegionalPriceQuotes(state.world,opening.ledger,2200)
 const market=createClassifiedFoodMarket(state.world,opening.ledger,quotes,ops)
 assert.deepEqual(market.stockSnapshot().get('a'),[1000,0,5000,0,0,0].map((n,i)=>n-opening.losses.get('a')[i]))
 const l=new ConservationLedger(before)
 l.commit('opening',opening.operations)
 assert.deepEqual(l.snapshot().food,opening.ledger.food)
 assert.ok(opening.merchantLosses.get('a')[2]>0)
 assert.equal(market.rows.get('a').classes[2].openingStock,5000-opening.losses.get('a')[2])
})

test('nonzero merchant grain settles in the annual journal with shared labor and exact capital',async()=>{
 const {runMerchantStorageExperiment,auditLabFoodYear}=await import('../../controller/economics-lab.mjs')
 const {initializeMerchantCheckpoint}=await import('../../controller/prototype-merchant-checkpoint.mjs')
 const {commitAnnualTileAgriculture}=await import('../../controller/annual-tile-agriculture.mjs')
 let state
 runMerchantStorageExperiment({years:4,onFinalState:s=>{if(s.world.prototypeEntrepreneurStorage)state=s}})
 const ids=['A','B'],tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.04,regionId:'lab',legalOwnerId:null,effectiveControllerId:null,neighbors:ids.filter(x=>x!==id)}))
 const climates={A:{annualTemperatureC:20,annualPrecipitationMm:1500},B:{annualTemperatureC:25,annualPrecipitationMm:0}}
 const geo={earth:{source:'economics-lab-v1:cargo',tiles,regions:[{id:'lab',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>{const q=f(null,{climate:climates[id]});return {area:s.cultivatedKm2,fertility:s.fertility,potentialYield:q.potentialYieldPerKm2,temperatureSuitability:q.temperatureSuitability}}}}
 const t=state.world.tiles.find(t=>t.id==='A'),stock=1000000
 assert.ok(t.entrepreneurEvidence.foundingYear&&t.entrepreneurStorageUnits)
 // Explicit test endowment after the existing lab generates a genuine
 // entrepreneur. No endogenous merchant purchase is claimed by this fixture.
 state.scenario.settings.merchantInventoryPolicy='owned'
 state.ledgerCheckpoint=initializeMerchantCheckpoint(state.ledgerCheckpoint,ids)
 state.ledgerCheckpoint.state.food.set('merchant-food:A',stock)
 state.world.prototypeFoodClassification.food.push({id:'merchant-food:A',kcal:[0,0,600000,400000,0,0]})
 t.merchantOpeningEvidence={year:state.world.year,opening:stock,spoilage:0,inventory:stock,demand:0,buyerCash:0,handling:0,quote:t.regionalPriceEvidence.foodQuote,quantity:0,payment:0,handlingWorkers:0,closing:stock}
 // Stress demand only in the next year, so the merchant has a local buyer.
 state.scenario.settings.dailyEnergy=10000
 validateAnnualState(state)
 const before=structuredClone(state),plan=planScenarioYear(state,geo)
 const sale=plan.transfers.find(op=>op.kind==='dispatchFood'&&op.from==='merchant-food:A')
 assert.ok(sale?.amount>0)
 const bad=structuredClone(plan);bad.transfers.find(op=>op.kind==='dispatchFood'&&op.from==='merchant-food:A').amount--
 assert.throws(()=>commitAnnualTileAgriculture(state,state.world.year,bad.requests,bad.transfers,bad.economy,bad.environment,bad.dynamics,bad.populationPlan,bad.socialPolicy),/unverified/)
 assert.deepEqual(state,before)
 let emergence
 const next=advanceScenarioState(state,geo,1,{onEmergence:x=>{emergence=x}}),after=next.world.tiles.find(t=>t.id==='A'),e=after.merchantOpeningEvidence
 assert.ok(e.payment>0&&e.handlingWorkers>0)
 assert.equal(e.quantity,sale.amount)
 assert.equal(e.closing,stock-e.spoilage-e.quantity)
 assert.equal(after.entrepreneurEvidence.inventorySales,e.payment)
 assert.equal(after.merchantInventoryAccounting.openingCost,null)
 assert.equal(after.merchantInventoryAccounting.inventoryProfit,null)
 assert.equal(after.merchantInventoryAccounting.closingCost,0)
 assert.equal(after.localEconomyEvidence.merchantHandling,e.handlingWorkers)
 assert.equal(after.localEconomyEvidence.merchantFoodPaid,e.payment)
 assert.equal(after.workerSavingsEvidence.foodPaid,after.localEconomyEvidence.externalGoodsPaid+e.payment)
 assert.equal(emergence.purchasingPower.reconciled,true)
 const audit=auditLabFoodYear(before.ledgerCheckpoint,next.ledgerCheckpoint,next.world.temporaryCargoContracts,new Map([['merchant-food:A',[e.spoilage]],...next.world.tiles.map(t=>[t.id,t.annualFoodClimateEvidence.openingSpoilage])]))
 assert.equal(audit.rows.find(r=>r.id==='merchant-food:A').balanceError,0)
 assert.equal(audit.rows.find(r=>r.id==='merchant-food:A').preHarvestExports,e.quantity)
 const tampered=structuredClone(next);tampered.world.tiles.find(t=>t.id==='A').merchantOpeningEvidence.payment++
 assert.throws(()=>validateAnnualState(tampered),/merchant opening evidence/)
 assert.equal(next.ledgerCheckpoint.state.inTransit.get('merchant-clearing:A'),0)
 assert.deepEqual(decodeAnnualCheckpoint(encodeAnnualCheckpoint(next)),next)
 console.log({merchantOpening:e})
})

test('annual opening market cannot sell without available handling workers or buyer goods',async()=>{
 const {planLaborLimitedMerchantOpening}=await import('../../controller/prototype-merchant-opening-market.mjs')
 const {state}=fixture()
 const s=state.ledgerCheckpoint.state
 s.food.set('merchant-food:b',5000000)
 s.industrialInventory.set('goods:b',10000)
 const labor=new Map([['a',{remaining:0}],['b',{remaining:0}]])
 const q=createRegionalPriceQuotes(state.world,s,2200)
 const zero=planLaborLimitedMerchantOpening(state.world,s,2200,labor,new Map(),q)
 assert.equal(zero.rows.get('b').quantity,0)
 labor.get('b').remaining=1
 const limited=planLaborLimitedMerchantOpening(state.world,s,2200,labor,new Map(),q)
 assert.equal(limited.rows.get('b').quantity,state.world.prototypeFoodCommerce.perWorkingAgeKcal)
 assert.equal(limited.labor.get('b').remaining,0)
 assert.equal(labor.get('b').remaining,1)
 s.industrialInventory.set('goods:b',0)
 assert.equal(planLaborLimitedMerchantOpening(state.world,s,2200,labor,new Map(),q).rows.get('b').quantity,0)
})

test('endogenous procurement uses genuine merchant funds and sells naturally formed stock under a later demand shock',async()=>{
 const {runMerchantInventoryExperiment,auditLabFoodYear}=await import('../../controller/economics-lab.mjs')
 let state
 const result=runMerchantInventoryExperiment({years:4,onFinalState:s=>{if(s.scenario.settings.merchantInventoryPolicy==='owned')state=s}})
 const row=result.runs.at(-1).history.at(-1).rows.find(t=>t.id==='A')
 const purchase=row.merchantHarvest
 assert.ok(purchase?.quantity>0&&purchase.payment>0)
 assert.equal(row.merchantStock,purchase.quantity)
 assert.ok(purchase.residentStock-purchase.quantity>=purchase.annualNeed)
 assert.ok(purchase.closing+purchase.leased<=purchase.capacity)
 assert.ok(purchase.capital-purchase.payment>=purchase.reserve)
 assert.equal(row.entrepreneurEvidence.inventoryPurchases,purchase.payment)
 assert.equal(row.merchantAccounting.closingCost,purchase.payment)
 assert.equal(row.merchantAccounting.inventoryProfit,0)
 assert.equal(row.merchantAccounting.closingQuantity,purchase.quantity)
 assert.ok(purchase.handlingWorkers>0)
 assert.equal(result.runs.at(-1).history.at(-1).foodBalanceError,0)
 assert.equal(result.runs.at(-1).history.at(-1).purchasingPowerReconciled,true)
 const saved=decodeAnnualCheckpoint(encodeAnnualCheckpoint(state))
 assert.deepEqual(saved,state)
 const bad=structuredClone(state);bad.world.tiles.find(t=>t.id==='A').merchantHarvestEvidence.quantity++
 assert.throws(()=>validateAnnualState(bad),/merchant/)
 const ids=['A','B'],tiles=ids.map((id,i)=>({id,areaKm2:1000,lat:0,lon:i*.04,regionId:'lab',legalOwnerId:null,effectiveControllerId:null,neighbors:ids.filter(x=>x!==id)}))
 const climates={A:{annualTemperatureC:20,annualPrecipitationMm:1500},B:{annualTemperatureC:25,annualPrecipitationMm:0}}
 const geo={earth:{source:'economics-lab-v1:cargo',tiles,regions:[{id:'lab',tileIds:ids}]},runtime:{tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>{const q=f(null,{climate:climates[id]});return {area:s.cultivatedKm2,fertility:s.fertility,potentialYield:q.potentialYieldPerKm2,temperatureSuitability:q.temperatureSuitability}}}}
 // Remote observation must be non-mutating, using genuine purchased stock.
 let shadow
 const observed=advanceScenarioState(saved,geo,1,{onMerchantRemotePreview:r=>shadow=r})
 assert.deepEqual(observed,advanceScenarioState(saved,geo,1))
 assert.equal(shadow.ownedOrigins,1)
 assert.equal(shadow.knownCostOrigins,1)
 assert.ok(shadow.ownedKcal>0)
 // The stock above was actually bought, not injected. Explicitly stress next
 // year's demand to exercise the existing sale path under genuine shortage.
 saved.scenario.settings.dailyEnergy=10000
 let emergence
 const next=advanceScenarioState(saved,geo,1,{onEmergence:x=>{emergence=x}})
 const t=next.world.tiles.find(t=>t.id==='A'),sale=t.merchantOpeningEvidence
 assert.equal(sale.opening,purchase.quantity)
 assert.ok(sale.quantity>0&&sale.payment>0)
 assert.equal(sale.opening-sale.spoilage-sale.quantity,sale.closing)
 assert.equal(t.entrepreneurEvidence.inventorySales,sale.payment)
 const accounting=t.merchantInventoryAccounting
 assert.equal(accounting.openingCost,purchase.payment)
 assert.equal(accounting.costOfSales+accounting.spoilageCost,purchase.payment)
 assert.equal(accounting.inventoryProfit,sale.payment-purchase.payment)
 assert.equal(accounting.closingCost,0)
 assert.equal(accounting.workingAssetsChange,accounting.closingWorkingAssets-accounting.openingWorkingAssets)
 const forged=structuredClone(next);forged.world.tiles.find(t=>t.id==='A').merchantInventoryAccounting.costOfSales++
 assert.throws(()=>validateAnnualState(forged),/merchant inventory accounting/)
 // A pre-accounting save has no cost evidence; recover the basis directly
 // from its actual journal and compare next year's exact result.
 const historical=structuredClone(saved);delete historical.world.prototypeMerchantInventoryAccounting
 for(const tile of historical.world.tiles)delete tile.merchantInventoryAccounting
 assert.deepEqual(advanceScenarioState(historical,geo,1),next)
 console.log({inventoryAccounting:accounting})
 assert.ok(emergence.purchasingPower.reconciled)
 assert.equal(auditLabFoodYear(saved.ledgerCheckpoint,next.ledgerCheckpoint,next.world.temporaryCargoContracts).rows.find(r=>r.id==='merchant-food:A').balanceError,0)
 validateAnnualState(next)
 console.log({endogenousMerchantCycle:{purchase,sale}})
})
test('harvest procurement cannot spend the resident reserve, leased space, working capital or absent labor',async()=>{
 const {merchantHarvestOrder}=await import('../../controller/prototype-merchant-annual-harvest.mjs')
 const a={grain:90000000,residentStock:100000000,annualNeed:60000000,leased:60000000,capacity:80000000,owned:0,capital:10000,reserve:100,workers:10,rate:3400000,unmet:0,harvestQuote:.125,openingQuote:.5,priorQuote:.5,lossRate:.09,scale:100,baseLot:1000000}
 assert.equal(merchantHarvestOrder(a).quantity,20000000)
 for(const x of [{annualNeed:a.residentStock},{unmet:1},{leased:a.capacity},{capital:a.reserve},{workers:0},{harvestQuote:1}])assert.equal(merchantHarvestOrder({...a,...x}).quantity,0)
})
test('multi-year owned inventory lab conserves food and goods with no injected merchant stock',async()=>{
 const {runMerchantInventoryExperiment}=await import('../../controller/economics-lab.mjs')
 const history=runMerchantInventoryExperiment({years:12}).runs.at(-1).history
 assert.equal(history[0].rows.every(t=>t.merchantStock===0),true)
 assert.ok(history.some(y=>y.rows.some(t=>t.merchantHarvest?.quantity>0)))
 assert.ok(history.slice(1).every(y=>y.foodBalanceError===0&&y.tradeBalanceError===0&&y.purchasingPowerReconciled))
 let prior=0
 for(const y of history.slice(1)){
  const a=y.rows.find(t=>t.id==='A').merchantAccounting
  if(a){assert.equal(a.openingCost,prior);assert.equal(a.openingCost+a.purchaseCost-a.spoilageCost-a.costOfSales,a.closingCost);prior=a.closingCost}
  else assert.equal(prior,0)
 }
 assert.ok(history.some(y=>y.rows.some(t=>t.merchantAccounting?.inventoryProfit<0)))
})

test('warehouse wear cannot grant protected spoilage rates above actual shared capacity',async()=>{
 const {merchantFoodLossLots,climateFoodLossLots}=await import('../../controller/prototype-food-climate.mjs')
 const {state}=fixture(),t=state.world.tiles[0],p=state.world.prototypeEntrepreneurStorage
 t.entrepreneurStorageEvidence={capacity:1000,protectedGrain:600}
 const grain=[0,0,1000,0,0,0]
 const loss=merchantFoodLossLots(state.world,t,grain)
 assert.equal(loss[2],climateFoodLossLots([0,0,400,0,0,0],t.foodClimate,p.storageFactor)[2]+climateFoodLossLots([0,0,600,0,0,0],t.foodClimate)[2])
})
