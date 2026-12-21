import {validateJobLots} from '../../controller/prototype-job-lots.mjs'
import {validateQuarterlyWork} from '../../controller/prototype-quarterly-work.mjs'
import {validateToolPreorders} from '../../controller/prototype-tool-preorders.mjs'
import {validateMerchantFacilities} from '../../controller/prototype-merchant-facilities.mjs'
import {validateFacilityEconomy} from '../../controller/prototype-facility-economy.mjs'
import {validateToolEconomy} from '../../controller/prototype-tool-economy.mjs'
import {validateClassifiedFoodMarket} from '../../controller/prototype-classified-food-market.mjs'
import {validateFoodClimate} from '../../controller/prototype-food-climate.mjs'
import {foodClassificationTotals,validateFoodClassification} from '../../controller/prototype-food-classification.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {validateLocalHouseholdEconomy} from '../../controller/prototype-household-economy.mjs'
import {validateCommodityMarket} from '../../controller/prototype-commodity-market.mjs'
import {validateRegionalPriceEvidence} from '../../controller/prototype-regional-prices.mjs'
const settings={international:true,domesticTrade:true,communityTrade:true,commodityMoney:true,communityEnterprise:true,commodityBanking:true,genesis:true,globalSpread:true,warEffects:true,settlementDevelopment:true,populationMobility:true,scienceDevelopment:true,productiveInvestment:true,civilizationDevelopment:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',corridorTradePolicy:'relay',settlementGoodsScale:100}
function neighborhood(geo){
 const {earth,runtime}=geo,starts=['region:873','region:3086'],by=new Map(earth.tiles.map(t=>[t.id,t])),regionByTile=new Map(earth.regions.flatMap(r=>r.tileIds.map(id=>[id,r.id])))
 const valid=id=>{const q=runtime.tile(id);return q.surfaceFractions?.landFraction>.5&&Number.isFinite(q.climate?.annualTemperatureC)&&Number.isFinite(q.climate?.annualPrecipitationMm)}
 const near=new Set(earth.regions.filter(r=>starts.includes(r.id)).flatMap(r=>r.tileIds.filter(valid)));let front=[...near]
 for(let i=0;i<3;i++){const next=[];for(const id of front)for(const t of by.get(id).neighbors)if(!near.has(t)&&by.get(t)?.neighbors.includes(id)&&valid(t)){near.add(t);next.push(t)}front=next}
 const selected=[...new Set([...near].map(id=>regionByTile.get(id)))].sort(),complete=earth.regions.filter(r=>selected.includes(r.id)).flatMap(r=>r.tileIds.filter(valid))
 return {sampleReferenceRegions:selected,activeTiles:complete.length+6}
}
const add=(o,k,v)=>o[k]=(o[k]??0n)+BigInt(v),strings=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.toString()]))
test('20-year real Nile/Sahara climate-specific commodities and forward contracts',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
 const totals={},regions={}
 for(let y=1;y<=20;y++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>{e=x}})
  validateCommodityMarket(s.world,s.ledgerCheckpoint.state);validateRegionalPriceEvidence(s.world,s.ledgerCheckpoint.state);validateLocalHouseholdEconomy(s.world,s.ledgerCheckpoint.state)
  const l=e.localEconomy,c=e.commodityMarket
  assert.equal(BigInt(l.workforce),['transport','farm','extraction','industry','retail','services','commodityProduction','commodityTransport','remaining'].reduce((n,k)=>n+BigInt(l[k]),0n))
  assert.ok(BigInt(c.contractDelivered)<=BigInt(c.contractDue))
  for(const [p,row] of Object.entries(c.products))for(const [k,v] of Object.entries(row))add(totals,p+'_'+k,v)
  for(const k of ['shipments','contractDue','contractDelivered','freightReceipts','merchantMargin'])add(totals,k,c[k])
  for(const t of s.world.tiles){
   const label=t.referenceRegionId==='region:873'?'Nile':t.referenceRegionId==='region:3086'?'Sahara':null;if(!label)continue
   const r=regions[label]??={},x=t.tradeProductEvidence
   for(const [p,row] of Object.entries(x.products))for(const k of ['produced','sold','bought','consumed','sourceReceipts','productionWorkers'])add(r,p+'_'+k,row[k])
   add(r,'merchantMargin',x.merchantMargin);add(r,'freightReceipts',x.freightReceipts)
  }
  if([1,5,10,20].includes(y))console.log(JSON.stringify({commoditySample:{year:y,population:e.committed.population,food:e.committed.annualFood,market:c}}))
 }
 console.log(JSON.stringify({commodityComplete:{tiles:s.world.tiles.length,years:s.world.year,population:e.committed.population,contracts:s.world.tradeContracts.length,totals:strings(totals),regions:Object.fromEntries(Object.entries(regions).map(([k,v])=>[k,strings(v)]))}}))
})

test('20-year real Nile/Sahara with fiscal support and transport reform',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
 const totals={}
 for(let y=1;y<=20;y++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>{e=x}})
  for(const t of s.world.tiles){
   const r=t.publicFinanceEvidence,c=t.tradeProductEvidence
   for(const k of ['taxGoods','grantReceived','loanReceived','loanRepaid','foodTax','foodAid','unmetRequest'])add(totals,k,r[k])
   add(totals,'merchantMargin',c.merchantMargin);add(totals,'merchantWages',c.merchantWages)
   add(totals,'privateImports',t.annualFoodEvidence.imports)
  }
  if([1,5,10,20].includes(y))console.log(JSON.stringify({publicSample:{year:y,population:e.committed.population,food:e.committed.annualFood,market:e.commodityMarket,totals:strings(totals),loans:s.world.publicLoans.length}}))
 }
 console.log(JSON.stringify({publicComplete:{tiles:s.world.tiles.length,years:s.world.year,population:e.committed.population,contracts:s.world.tradeContracts.length,totals:strings(totals),merchantCapital:s.world.tiles.reduce((n,t)=>n+t.tradeProductEvidence.merchantClosing,0),loans:s.world.publicLoans.length,shortageTiles:s.world.tiles.filter(t=>t.annualFoodEvidence.unmet>0).length}}))
})

test('20-year real Nile/Sahara with food-backed merchant concessions',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',merchantVenturePolicy:'food-backed'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
 const totals={},diagnostics={}
 for(let y=1;y<=20;y++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>{e=x}})
  const ds=s.world.merchantVentureDeliveries,amounts={}
  for(const d of ds)for(const k of ['workers','wageKcal','acquisitionKcal','freightKcal','quantity'])add(totals,k,d[k])
  for(const [k,v] of Object.entries(s.world.merchantVentureDiagnostics))add(diagnostics,k,v)
  for(const t of s.world.tiles){
   const label=t.referenceRegionId==='region:873'?'Nile':t.referenceRegionId==='region:3086'?'Sahara':null;if(label){const r=amounts[label]??={};add(r,'population',s.ledgerCheckpoint.state.population.get(t.id));add(r,'foodUnmet',t.annualFoodEvidence.unmet);add(r,'ventureWorkers',t.localEconomyEvidence.ventureProduction??0)}
  }
  if([1,5,10,20].includes(y))console.log(JSON.stringify({ventureSample:{year:y,population:e.committed.population,food:e.committed.annualFood,rights:s.world.merchantVentures.length,deliveries:ds.length,totals:strings(totals),diagnostics:strings(diagnostics),regions:Object.fromEntries(Object.entries(amounts).map(([k,v])=>[k,strings(v)]))}}))
 }
 console.log(JSON.stringify({ventureComplete:{tiles:s.world.tiles.length,years:s.world.year,population:e.committed.population,rights:s.world.merchantVentures.length,totals:strings(totals),diagnostics:strings(diagnostics),shortageTiles:s.world.tiles.filter(t=>t.annualFoodEvidence.unmet>0).length}}))
})

test('20-year real Nile/Sahara with merchant warehouses and public procurement',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',merchantVenturePolicy:'food-backed',warehouseProcurementPolicy:'warehouses',foodClassificationPolicy:'graded'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
 const totals={},diagnostics={}
 for(let y=1;y<=20;y++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>{e=x}})
  validateFoodClassification(s.world,s.ledgerCheckpoint.state,'graded')
  const classified=foodClassificationTotals(s.world)
  for(const k of ['food','inTransit']){assert.equal(classified[k][2],[...s.ledgerCheckpoint.state[k].values()].reduce((n,v)=>n+BigInt(v),0n));assert.ok(classified[k].every((n,i)=>i===2||n===0n))}
  if([1,5,10,20].includes(y))console.log(JSON.stringify({classificationSample:{year:y,residentKcal:classified.food[2].toString(),transitKcal:classified.inTransit[2].toString()}}))
  const w=s.world.warehouseEvidence
  for(const a of w.warehouses){for(const k of ['purchased','purchaseCost','spoilage','spoilageCost','leasePaid','maintenancePaid','privateSold','publicSold','revenue','freight','stockCostSold'])add(totals,k,a.annual[k])}
  for(const s of w.shipments){add(totals,s.kind+'Payment',s.payment);add(totals,s.kind+'Profit',s.profit);if(s.agreementId)add(totals,'optionDelivered',s.food)}
  for(const p of w.premiums){add(totals,'premium',p.premium);add(totals,'reserved',p.quantity)}
  for(const [k,v] of Object.entries(w.diagnostics))add(diagnostics,k,v)
  const regions={}
  for(const t of s.world.tiles){const label=t.referenceRegionId==='region:873'?'Nile':t.referenceRegionId==='region:3086'?'Sahara':null;if(label){const r=regions[label]??={};add(r,'population',s.ledgerCheckpoint.state.population.get(t.id));add(r,'foodUnmet',t.annualFoodEvidence.unmet);add(r,'procurementFood',t.publicFinanceEvidence.procurementFood??0);add(r,'warehouseStock',s.ledgerCheckpoint.state.inTransit.get('merchant-warehouse:'+t.id))}}
  if([1,5,10,20].includes(y))console.log(JSON.stringify({warehouseSample:{year:y,population:e.committed.population,food:e.committed.annualFood,warehouses:w.warehouses.length,owners:new Set(w.warehouses.map(x=>x.ownerTileId)).size,closingStock:w.warehouses.reduce((n,x)=>n+x.stock,0),agreements:w.agreements.length,totals:strings(totals),diagnostics:strings(diagnostics),regions:Object.fromEntries(Object.entries(regions).map(([k,v])=>[k,strings(v)]))}}))
 }
 const w=s.world.warehouseEvidence
 console.log(JSON.stringify({warehouseComplete:{tiles:s.world.tiles.length,years:s.world.year,population:e.committed.population,warehouses:w.warehouses.length,owners:new Set(w.warehouses.map(x=>x.ownerTileId)).size,closingStock:w.warehouses.reduce((n,x)=>n+x.stock,0),agreements:w.agreements.length,totals:strings(totals),diagnostics:strings(diagnostics),shortageTiles:s.world.tiles.filter(t=>t.annualFoodEvidence.unmet>0).length}}))
})

test('20-year real Nile/Sahara with climate food production and storage',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',merchantVenturePolicy:'food-backed',warehouseProcurementPolicy:'warehouses',foodClassificationPolicy:'climate'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
 const totals={},warehouseTotals={}
 for(let y=1;y<=20;y++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>{e=x}})
  validateFoodClassification(s.world,s.ledgerCheckpoint.state,'climate');validateFoodClimate(s.world,'climate')
  const regions={}
  for(const t of s.world.tiles){
   const v=t.annualFoodClimateEvidence,l=t.localEconomyEvidence
   assert.ok(v.fishingWorkers<=l.farm)
   for(const [i,k] of ['A','A-premium','B','B-premium','C','C-premium'].entries()){
    add(totals,'harvest_'+k,v.harvest[i]);add(totals,'loss_'+k,v.openingSpoilage[i])
   }
   add(totals,'fishingKcal',v.fishingKcal);add(totals,'fishingWorkerYears',v.fishingWorkers)
   const label=t.referenceRegionId==='region:873'?'Nile':t.referenceRegionId==='region:3086'?'Sahara':null
   if(label){const r=regions[label]??={};add(r,'population',s.ledgerCheckpoint.state.population.get(t.id));add(r,'foodUnmet',t.annualFoodEvidence.unmet);add(r,'freshHarvest',v.harvest[0]);add(r,'grainHarvest',v.harvest[2]);add(r,'fishingWorkers',v.fishingWorkers);add(r,'fishingKcal',v.fishingKcal);add(r,'spoilage',v.openingSpoilage.reduce((n,x)=>n+x,0))}
  }
  for(const a of s.world.warehouseEvidence.warehouses)for(const k of ['purchased','spoilage','privateSold','publicSold'])add(warehouseTotals,k,a.annual[k])
  if([1,5,10,20].includes(y)){
   const f=foodClassificationTotals(s.world)
   console.log(JSON.stringify({climateSample:{year:y,population:e.committed.population,food:e.committed.annualFood,totals:strings(totals),warehouseTotals:strings(warehouseTotals),warehouseCount:s.world.merchantWarehouses.length,stock:Object.fromEntries(Object.entries(f).map(([k,v])=>[k,v.map(String)])),regions:Object.fromEntries(Object.entries(regions).map(([k,r])=>[k,strings(r)]))}}))
  }
 }
 assert.ok(totals.fishingKcal>0n&&totals.harvest_A>0n&&totals.harvest_B>0n)
 console.log(JSON.stringify({climateComplete:{tiles:s.world.tiles.length,years:s.world.year,population:e.committed.population,shortageTiles:e.committed.annualFood.shortageTiles,totals:strings(totals),warehouseTotals:strings(warehouseTotals)}}))
})

test('20-year real Nile/Sahara: physical classified private food deals',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',merchantVenturePolicy:'food-backed',warehouseProcurementPolicy:'warehouses',foodClassificationPolicy:'climate',foodMarketPolicy:'classified'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
 const totals={}
 for(let y=1;y<=20;y++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>{e=x}})
  validateClassifiedFoodMarket(s.world,'classified');validateFoodClassification(s.world,s.ledgerCheckpoint.state,'climate')
  const regions={}
  for(const t of s.world.tiles){
   const r=t.classifiedFoodMarketEvidence
   for(const x of r.classes){add(totals,x.name+'_sold',x.sold);add(totals,x.name+'_sellerGoods',x.sellerGoods);add(totals,x.name+'_buyerGoods',x.buyerGoods)}
   const name=t.referenceRegionId==='region:873'?'Nile':t.referenceRegionId==='region:3086'?'Sahara':null
   if(name){
    const a=regions[name]??={population:0,tiles:0,quoteSums:Array(6).fill(0),sold:Array(6).fill(0),bought:Array(6).fill(0),unmet:0}
    if(s.ledgerCheckpoint.state.population.get(t.id)>0){a.tiles++;r.classes.forEach((x,i)=>a.quoteSums[i]+=x.quote)}
    a.population+=s.ledgerCheckpoint.state.population.get(t.id);a.unmet+=t.annualFoodEvidence.unmet
    r.classes.forEach((x,i)=>{a.sold[i]+=x.sold;a.bought[i]+=x.bought})
   }
  }
  if([1,5,10,20].includes(y)){
   console.log(JSON.stringify({classifiedSample:{year:y,population:e.committed.population,food:e.committed.annualFood,totals:strings(totals),regions:Object.fromEntries(Object.entries(regions).map(([k,r])=>[k,{population:r.population,unmet:r.unmet,meanQuote:r.quoteSums.map(v=>r.tiles?v/r.tiles:null),sold:r.sold,bought:r.bought}]))}}))
  }
 }
 console.log(JSON.stringify({classifiedComplete:{tiles:s.world.tiles.length,years:s.world.year,population:e.committed.population,shortageTiles:e.committed.annualFood.shortageTiles,totals:strings(totals)}}))
})

test('20-year real Nile/Sahara: actual post-harvest private food deals',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',merchantVenturePolicy:'food-backed',warehouseProcurementPolicy:'warehouses',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
 const totals={}
 for(let y=1;y<=20;y++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>{e=x}})
  validateClassifiedFoodMarket(s.world,'seasonal');validateLocalHouseholdEconomy(s.world,s.ledgerCheckpoint.state);validateFoodClassification(s.world,s.ledgerCheckpoint.state,'climate')
  const a=e.harvestMarket,power=e.purchasingPower
  assert.equal(power.reconciled,true)
  const adjacent=power.cohorts.find(c=>c.name==='adjacent-deficit')
  if(adjacent)assert.equal(adjacent.tiles,a.deficitWithAdjacentSurplusTiles)
  if([1,2,3,5,10,20].includes(y)){
   const compact=c=>({name:c.name,tiles:c.tiles,annual:c.annual,opening:c.opening,closing:c.closing,institutionOpening:c.institutionOpening,institutionClosing:c.institutionClosing,stages:c.stages.filter(x=>x.opening!==x.closing||x.received!=='0'||x.paid!=='0'||x.name==='harvest-private-commerce'||x.name==='industry-production'||x.name==='commodity-market').map(({name,opening,closing,zeroBalances,positiveToZero,zeroToPositive,received,paid,produced,consumed,discarded,capitalized,counterparties})=>({name,opening,closing,zeroBalances,positiveToZero,zeroToPositive,received,paid,produced,consumed,discarded,capitalized,counterparties}))})
   console.log(JSON.stringify({purchasingPowerSample:{year:y,cohorts:power.cohorts.map(compact),tiles:power.sampleTiles}}))
  }
  assert.equal(a.opportunities,Object.values(a.firstBlock).reduce((n,v)=>n+v,0))
  assert.equal(a.readyBorders,a.firstBlock.ready??0)
  assert.equal(a.deficitTiles,a.deficitNoAdjacentSurplusTiles+a.deficitWithAdjacentSurplusTiles)
  assert.equal(a.deficitTiles,Object.values(a.deficitByNearestSurplusHops).reduce((n,v)=>n+v.tiles,0))
  assert.equal(BigInt(a.deficitKcal)-BigInt(a.actualKcal),BigInt(a.remainingDeficitKcal))
  assert.equal(a.actualKcal,s.world.tiles.reduce((n,t)=>n+BigInt(t.classifiedFoodMarketEvidence.classes.reduce((v,x)=>v+x.harvestBought,0)),0n).toString())
  if([1,2,3,5,10,20].includes(y))console.log(JSON.stringify({harvestDiagnosis:{year:y,...a}}))
  const regions={}
  for(const t of s.world.tiles){
   const r=t.classifiedFoodMarketEvidence
   for(const x of r.classes){add(totals,x.name+'_sold',x.sold);add(totals,x.name+'_harvestSold',x.harvestSold);add(totals,x.name+'_sellerGoods',x.sellerGoods);add(totals,x.name+'_buyerGoods',x.buyerGoods)}
   const name=t.referenceRegionId==='region:873'?'Nile':t.referenceRegionId==='region:3086'?'Sahara':null
   if(name){
    const a=regions[name]??={population:0,tiles:0,quoteSums:Array(6).fill(0),sold:Array(6).fill(0),bought:Array(6).fill(0),unmet:0}
    if(s.ledgerCheckpoint.state.population.get(t.id)>0){a.tiles++;r.classes.forEach((x,i)=>a.quoteSums[i]+=x.quote)}
    a.population+=s.ledgerCheckpoint.state.population.get(t.id);a.unmet+=t.annualFoodEvidence.unmet
    r.classes.forEach((x,i)=>{a.sold[i]+=x.sold;a.bought[i]+=x.bought})
   }
  }
  if([1,5,10,20].includes(y)){
   console.log(JSON.stringify({seasonalSample:{year:y,population:e.committed.population,food:e.committed.annualFood,totals:strings(totals),regions:Object.fromEntries(Object.entries(regions).map(([k,r])=>[k,{population:r.population,unmet:r.unmet,meanQuote:r.quoteSums.map(v=>r.tiles?v/r.tiles:null),sold:r.sold,bought:r.bought}]))}}))
  }
 }
 console.log(JSON.stringify({seasonalComplete:{tiles:s.world.tiles.length,years:s.world.year,population:e.committed.population,shortageTiles:e.committed.annualFood.shortageTiles,totals:strings(totals)}}))
})

test('20-year real Nile/Sahara: conservative crop labor release and actual purchasing power',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',merchantVenturePolicy:'food-backed',warehouseProcurementPolicy:'warehouses',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
 const cumulative={},releasedTiles=new Set()
 for(let y=1;y<=20;y++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>{e=x}})
  const p=e.productiveLabor
  assert.ok(BigInt(p.harvestAfter)>=BigInt(p.harvestBefore));assert.equal(p.releasedWorkers,p.rows.reduce((n,r)=>n+r.released,0))
  p.rows.forEach(r=>releasedTiles.add(r.id))
  add(cumulative,'releasedWorkerYears',p.releasedWorkers);add(cumulative,'releasedZeroCropWorkerYears',p.zeroCropWorkers);add(cumulative,'releasedFixedWaterWorkerYears',p.fixedWaterWorkers)
  validateClassifiedFoodMarket(s.world,'seasonal');validateLocalHouseholdEconomy(s.world,s.ledgerCheckpoint.state);validateFoodClassification(s.world,s.ledgerCheckpoint.state,'climate')
  const groups={}
  const a=e.harvestMarket,adjacent=new Set(a.selection.adjacent),freed=new Set(p.rows.map(r=>r.id)),inv=s.ledgerCheckpoint.state.industrialInventory
  for(const t of s.world.tiles){
   const id=t.id,l=t.localEconomyEvidence,c=t.classifiedFoodMarketEvidence,f=t.annualFoodEvidence
   for(const x of c.classes){add(cumulative,x.name+'_sold',x.sold);add(cumulative,x.name+'_harvestSold',x.harvestSold)}
   add(cumulative,'goodsProduced',l.goodsProduced)
   for(const name of ['all',...(adjacent.has(id)?['adjacent-deficit']:[]),...(freed.has(id)?['released-this-year']:[]),...(t.referenceRegionId==='region:873'?['Nile']:t.referenceRegionId==='region:3086'?['Sahara']:[])]){
    const g=groups[name]??={tiles:0,population:0,harvest:0n,unmet:0n,goods:0n,goodsProduced:0n,farm:0,extraction:0,industry:0,transport:0,commodityProduction:0,commodityTransport:0,remaining:0,imports:0n}
    g.tiles++;g.population+=s.ledgerCheckpoint.state.population.get(id)
    for(const k of ['farm','extraction','industry','transport','commodityProduction','commodityTransport','remaining'])g[k]+=l[k]
    for(const k of ['harvest','unmet','imports'])add(g,k,f[k])
    add(g,'goods',inv.get('goods:'+id));add(g,'goodsProduced',l.goodsProduced)
   }
  }
  if([1,2,3,5,10,20].includes(y))console.log(JSON.stringify({productiveSample:{year:y,population:e.committed.population,food:e.committed.annualFood,released:{workers:p.releasedWorkers,zero:p.zeroCropWorkers,fixedWater:p.fixedWaterWorkers,tiles:p.releasedTiles,harvestBefore:p.harvestBefore,harvestAfter:p.harvestAfter,regions:Object.fromEntries(['region:873','region:3086'].map(id=>[id,p.rows.filter(r=>r.referenceRegionId===id).reduce((n,r)=>n+r.released,0)]))},cumulative:strings(cumulative),groups:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).map(([p,n])=>[p,typeof n==='bigint'?n.toString():n]))])),adjacentOpportunities:a.opportunities,adjacentNoFunds:a.overlappingBlockers['no-payment-goods']??0,harvestKcal:a.actualKcal}}))
 }
 console.log(JSON.stringify({productiveComplete:{tiles:s.world.tiles.length,years:s.world.year,population:e.committed.population,food:e.committed.annualFood,releasedTiles:releasedTiles.size,cumulative:strings(cumulative)}}))
})

test('20-year real Nile/Sahara: physical tool demand, jobs and purchasing power',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',merchantVenturePolicy:'food-backed',warehouseProcurementPolicy:'warehouses',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',toolEconomyPolicy:'durable'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
 const cumulative={}
 for(let year=1;year<=20;year++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>e=x})
  validateToolEconomy(s.world,s.ledgerCheckpoint.state,'durable')
  assert.equal(e.purchasingPower.reconciled,true)
  const sums={},regions={}
  for(const t of s.world.tiles){
   const r=t.toolEconomyEvidence,l=t.localEconomyEvidence,f=t.annualFoodEvidence
   assert.equal(l.workforce,['farm','extraction','industry','transport','retail','services','commodityProduction','commodityTransport','toolIndustry','toolTransport','remaining'].reduce((n,k)=>n+l[k],0))
   for(const k of ['demand','worn','newKits','repaired','sold','bought','paid','received','smelters','smiths','carriers','closing','unfilled']){add(sums,k,r[k]);add(cumulative,k,r[k])}
   const label=t.referenceRegionId==='region:873'?'Nile':t.referenceRegionId==='region:3086'?'Sahara':null
   if(label){const a=regions[label]??={};for(const k of ['demand','newKits','sold','bought','received','smelters','smiths','carriers','closing','unfilled'])add(a,k,r[k]);add(a,'population',l.population);add(a,'foodUnmet',f.unmet);add(a,'foodImports',f.imports)}
  }
  if([1,2,5,10,20].includes(year))console.log(JSON.stringify({toolsSample:{year,population:e.committed.population,food:e.committed.annualFood,totals:strings(sums),cumulative:strings(cumulative),regions:Object.fromEntries(Object.entries(regions).map(([k,v])=>[k,strings(v)]))}}))
 }
 console.log(JSON.stringify({toolsComplete:{tiles:s.world.tiles.length,years:s.world.year,population:e.committed.population,cumulative:strings(cumulative)}}))
})

test('20-year real Nile/Sahara: actual construction, equipment and funded demand',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',merchantVenturePolicy:'food-backed',warehouseProcurementPolicy:'warehouses',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',toolEconomyPolicy:'durable',facilityEconomyPolicy:'expandable'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
 const cumulative={}
 for(let year=1;year<=20;year++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>e=x})
  validateFacilityEconomy(s.world,s.ledgerCheckpoint.state,'expandable');validateToolEconomy(s.world,s.ledgerCheckpoint.state,'durable')
  assert.equal(e.purchasingPower.reconciled,true)
  const totals={},regions={},blocks={}
  for(const t of s.world.tiles){
   const f=t.facilityEvidence,r=t.toolEconomyEvidence,l=t.localEconomyEvidence
   assert.equal(l.workforce,['farm','extraction','industry','transport','retail','services','commodityProduction','commodityTransport','toolIndustry','toolTransport','construction','remaining'].reduce((n,k)=>n+l[k],0))
   for(const k of ['mine','smelter','smith']){add(totals,k+'Slots',f.closing[k]);add(totals,k+'Built',f.built[k]);add(cumulative,k+'Built',f.built[k]);add(blocks,k+':'+f.blocked[k],1)}
   for(const k of ['workers','goodsUsed','woodUsed','neighborBacklog','localBacklog']){add(totals,k,f[k]);add(cumulative,k,f[k])}
   for(const k of ['sold','bought','newKits','repaired','unfilled']){add(totals,k,r[k]);add(cumulative,k,r[k])}
   if(r.unfilled){add(totals,'toolNeedTiles',1);if(r.foodUnmet)add(totals,'toolNeedFoodDeficitTiles',1);else if(r.openingGoods-r.foodReserve-r.paid<225)add(totals,'toolNeedNoBudgetTiles',1);else add(totals,'toolNeedWithBudgetTiles',1)}
   const label=t.referenceRegionId==='region:873'?'Nile':t.referenceRegionId==='region:3086'?'Sahara':null
   if(label){const a=regions[label]??={};add(a,'workers',f.workers);add(a,'built',f.built.mine+f.built.smelter+f.built.smith);add(a,'fundedBacklog',f.neighborBacklog);add(a,'population',l.population);add(a,'foodImports',t.annualFoodEvidence.imports)}
  }
  if([1,2,5,10,20].includes(year))console.log(JSON.stringify({facilitySample:{year,population:e.committed.population,food:e.committed.annualFood,totals:strings(totals),blocks:strings(blocks),cumulative:strings(cumulative),regions:Object.fromEntries(Object.entries(regions).map(([k,v])=>[k,strings(v)]))}}))
 }
 console.log(JSON.stringify({facilityComplete:{tiles:s.world.tiles.length,years:s.world.year,population:e.committed.population,cumulative:strings(cumulative)}}))
})

test('20-year real Nile/Sahara: merchant-funded production concessions',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',merchantVenturePolicy:'food-backed',warehouseProcurementPolicy:'warehouses',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',toolEconomyPolicy:'durable',facilityEconomyPolicy:'expandable',merchantFacilityPolicy:'merchant'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
 for(let year=1;year<=20;year++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>e=x})
  validateMerchantFacilities(s.world,s.ledgerCheckpoint.state,'merchant')
  validateFacilityEconomy(s.world,s.ledgerCheckpoint.state,'expandable');validateToolEconomy(s.world,s.ledgerCheckpoint.state,'durable');validateCommodityMarket(s.world,s.ledgerCheckpoint.state)
  assert.equal(e.purchasingPower.reconciled,true)
  const totals={},regions={}
  for(const t of s.world.tiles){
   const l=t.localEconomyEvidence,r=t.toolEconomyEvidence
   assert.equal(l.workforce,['farm','extraction','industry','transport','retail','services','commodityProduction','commodityTransport','toolIndustry','toolTransport','construction','facilityTransport','remaining'].reduce((n,k)=>n+l[k],0))
   for(const k of ['sold','bought','newKits','unfilled'])add(totals,k,r[k])
   add(totals,'merchantCapital',s.ledgerCheckpoint.state.industrialInventory.get('merchant-capital:'+t.id))
   const label=t.referenceRegionId==='region:873'?'Nile':t.referenceRegionId==='region:3086'?'Sahara':null
   if(label){const a=regions[label]??={};add(a,'population',s.ledgerCheckpoint.state.population.get(t.id));add(a,'foodImports',t.annualFoodEvidence.imports);add(a,'foodUnmet',t.annualFoodEvidence.unmet)}
  }
  const projects=s.world.merchantFacilityProjects
  for(const p of projects)for(const k of ['cost','wages','materials','workingCapital','lifetimeRoyalties','workingSpent'])add(totals,k,p[k])
  if([1,2,5,10,20].includes(year))console.log(JSON.stringify({merchantFacilitySample:{year,population:e.committed.population,food:e.committed.annualFood,projects:projects.length,totals:strings(totals),blocks:s.world.merchantFacilityDiagnostics,regions:Object.fromEntries(Object.entries(regions).map(([k,v])=>[k,strings(v)]))}}))
 }
 console.log(JSON.stringify({merchantFacilityComplete:{tiles:s.world.tiles.length,years:s.world.year,population:e.committed.population,projects:s.world.merchantFacilityProjects.length}}))
})

test('20-year real Nile/Sahara: prepaid tool demand and supply contracts',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',merchantVenturePolicy:'food-backed',warehouseProcurementPolicy:'warehouses',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',toolEconomyPolicy:'durable',facilityEconomyPolicy:'expandable',merchantFacilityPolicy:'merchant',toolPreorderPolicy:'prepaid'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
 const cumulative={}
 for(let year=1;year<=20;year++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>e=x})
  validateToolPreorders(s.world,s.ledgerCheckpoint.state,'prepaid');validateMerchantFacilities(s.world,s.ledgerCheckpoint.state,'merchant');validateToolEconomy(s.world,s.ledgerCheckpoint.state,'durable');assert.equal(e.purchasingPower.reconciled,true)
  for(const x of s.world.toolPreorders){add(cumulative,'orders',1);add(cumulative,'orderedKits',x.quantity);add(cumulative,'advance',x.advance);add(cumulative,'escrow',x.escrow)}
  for(const x of s.world.toolPreorderSettlements){for(const k of ['delivered','paidOnDelivery','refund','lostAdvance'])add(cumulative,k,x[k])}
  const totals={},regions={}
  for(const t of s.world.tiles){const r=t.toolEconomyEvidence;for(const k of ['sold','unfilled','newKits'])add(totals,k,r[k]);add(totals,'merchantCapital',s.ledgerCheckpoint.state.industrialInventory.get('merchant-capital:'+t.id))
   const label=t.referenceRegionId==='region:873'?'Nile':t.referenceRegionId==='region:3086'?'Sahara':null
   if(label){const a=regions[label]??={};add(a,'population',s.ledgerCheckpoint.state.population.get(t.id));add(a,'foodImports',t.annualFoodEvidence.imports);add(a,'foodUnmet',t.annualFoodEvidence.unmet)}
  }
  if([1,2,5,10,20].includes(year))console.log(JSON.stringify({toolPreorderSample:{year,population:e.committed.population,projects:s.world.merchantFacilityProjects.length,food:e.committed.annualFood,diagnostics:s.world.toolPreorderDiagnostics,totals:strings(totals),cumulative:strings(cumulative),regions:Object.fromEntries(Object.entries(regions).map(([k,v])=>[k,strings(v)]))}}))
 }
 console.log(JSON.stringify({toolPreorderComplete:{tiles:s.world.tiles.length,years:s.world.year,population:e.committed.population,projects:s.world.merchantFacilityProjects.length,cumulative:strings(cumulative)}}))
})

test('20-year real Nile/Sahara: quarterly paid commuters and same-year food purchasing',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',merchantVenturePolicy:'food-backed',warehouseProcurementPolicy:'warehouses',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',toolEconomyPolicy:'durable',facilityEconomyPolicy:'expandable',merchantFacilityPolicy:'merchant',toolPreorderPolicy:'prepaid',quarterlyWorkPolicy:'quarterly'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
 const cumulative={}
 for(let year=1;year<=20;year++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>e=x})
  validateQuarterlyWork(s.world,s.ledgerCheckpoint.state,'quarterly');validateLocalHouseholdEconomy(s.world,s.ledgerCheckpoint.state);assert.equal(e.purchasingPower.reconciled,true)
  const totals={},regions={}
  for(const x of s.world.quarterlyWorkContracts){add(totals,'workdays',x.days);add(totals,'wages',x.wage);add(totals,'contracts',1);add(cumulative,'workdays',x.days);add(cumulative,'wages',x.wage);add(cumulative,'contracts',1)}
  for(const t of s.world.tiles){const l=t.localEconomyEvidence,r=t.quarterlyWorkEvidence
   assert.equal(l.workforce,['farm','extraction','industry','transport','retail','services','commodityProduction','commodityTransport','toolIndustry','toolTransport','construction','facilityTransport','awayWork','remaining'].reduce((n,k)=>n+l[k],0))
   const label=t.referenceRegionId==='region:873'?'Nile':t.referenceRegionId==='region:3086'?'Sahara':null
   if(label){const a=regions[label]??={};add(a,'population',s.ledgerCheckpoint.state.population.get(t.id));add(a,'foodImports',t.annualFoodEvidence.imports);add(a,'foodUnmet',t.annualFoodEvidence.unmet);add(a,'wagesReceived',r.wagesReceived);add(a,'awayDays',r.awayDays)}
  }
  if([1,2,5,10,20].includes(year))console.log(JSON.stringify({quarterlyWorkSample:{year,population:e.committed.population,food:e.committed.annualFood,diagnostics:s.world.quarterlyWorkDiagnostics,totals:strings(totals),cumulative:strings(cumulative),regions:Object.fromEntries(Object.entries(regions).map(([k,v])=>[k,strings(v)]))}}))
 }
 console.log(JSON.stringify({quarterlyWorkComplete:{tiles:s.world.tiles.length,years:s.world.year,population:e.committed.population,cumulative:strings(cumulative)}}))
})

test('20-year real Nile/Sahara: quarterly employer job lots and public works',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',merchantVenturePolicy:'food-backed',warehouseProcurementPolicy:'warehouses',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',toolEconomyPolicy:'durable',facilityEconomyPolicy:'expandable',merchantFacilityPolicy:'merchant',toolPreorderPolicy:'prepaid',quarterlyWorkPolicy:'quarterly',jobLotPolicy:'market'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
 const cumulative={}
 for(let year=1;year<=20;year++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>e=x})
  validateJobLots(s.world,s.ledgerCheckpoint.state,'market');validateQuarterlyWork(s.world,s.ledgerCheckpoint.state,'quarterly');validateLocalHouseholdEconomy(s.world,s.ledgerCheckpoint.state);assert.equal(e.purchasingPower.reconciled,true)
  const totals={},regions={}
  for(const x of s.world.quarterlyWorkContracts){add(totals,'workdays',x.days);add(totals,'wages',x.wage);add(totals,'contracts',1);add(cumulative,'workdays',x.days);add(cumulative,'wages',x.wage);add(cumulative,'contracts',1)}
  for(const x of s.world.jobLotContracts){for(const [k,v] of [[x.kind,1],['jobWages',x.wage],['jobWorkdays',x.days]]){add(totals,k,v);add(cumulative,k,v)}}
  for(const x of s.world.jobLotPostings){add(totals,'posted',x.posted);add(cumulative,'posted',x.posted)}
  for(const t of s.world.tiles){const l=t.localEconomyEvidence,r=t.quarterlyWorkEvidence
   assert.equal(l.workforce,['farm','extraction','industry','transport','retail','services','commodityProduction','commodityTransport','toolIndustry','toolTransport','construction','facilityTransport','awayWork','remaining'].reduce((n,k)=>n+l[k],0))
   const label=t.referenceRegionId==='region:873'?'Nile':t.referenceRegionId==='region:3086'?'Sahara':null
   if(label){const a=regions[label]??={};add(a,'population',s.ledgerCheckpoint.state.population.get(t.id));add(a,'foodImports',t.annualFoodEvidence.imports);add(a,'foodUnmet',t.annualFoodEvidence.unmet);add(a,'wagesReceived',r.wagesReceived);add(a,'awayDays',r.awayDays);add(a,'jobWages',r.jobLotWages);add(a,'jobDays',r.jobLotDays);add(a,'unassigned',l.remaining)}
  }
  if([1,2,5,10,20].includes(year))console.log(JSON.stringify({jobLotSample:{year,population:e.committed.population,food:e.committed.annualFood,diagnostics:s.world.jobLotDiagnostics,totals:strings(totals),cumulative:strings(cumulative),regions:Object.fromEntries(Object.entries(regions).map(([k,v])=>[k,strings(v)]))}}))
 }
 console.log(JSON.stringify({jobLotComplete:{tiles:s.world.tiles.length,years:s.world.year,population:e.committed.population,cumulative:strings(cumulative)}}))
})
