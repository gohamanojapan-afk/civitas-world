// Integrated 241: a first local household market. The existing finished-good
// stock is the pooled household means of settlement, NOT new fiat or GDP.
// Sector accounts receive actual payments and distribute the same receipts
// once as labor/proprietor income. The aggregate nutritional ledger remains
// authoritative; self-provisioning continues when there is no paying market.
import {count,nonnegative} from '../engine/src/models/numeric.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {transportEffortWeight,transportEffortScale} from './prototype-food-commerce.mjs'
import {goodsScale} from './prototype-goods-units.mjs'

export const localIncomeId=(id,sector)=>'local-income:'+sector+':'+id
export const localIncomeSectors=['farm','retail','service']
export function workingPopulation(groups){
 const out=new Map()
 for(const g of groups??[]){
  let n=0;for(let i=15;i<65;i++)n+=count(g.cohorts[i]??0,'working age')
  out.set(g.tileId,count((out.get(g.tileId)??0)+n,'working age total'))
 }
 return out
}
export function localLaborBudget(world,groups,exchanges){
 const workers=workingPopulation(groups),opening=workingPopulation(world.entities.populationGroups),loads=new Map(),efforts=new Map(),tiles=new Map(world.tiles.map(t=>[t.id,t]))
 for(const x of exchanges){
  const path=x.routeTileIds??[x.donor,x.recipient]
  for(let i=1;i<path.length;i++)for(const id of [path[i-1],path[i]]){loads.set(id,count((loads.get(id)??0)+x.food,'transport work'));efforts.set(id,count((efforts.get(id)??0)+(x.food+(x.cargoEquivalentKcal??0))*transportEffortWeight(world,tiles.get(path[i-1]),tiles.get(path[i])),'transport effort'))}
 }
 const base=world.prototypeFoodCommerce.perWorkingAgeKcal
 if(!base)throw RangeError('local labor requires handling allowance')
 return new Map(world.tiles.map(t=>{
  const workforce=workers.get(t.id)??0,openingWorkers=opening.get(t.id)??0,transportKcal=loads.get(t.id)??0,transportEffort=efforts.get(t.id)??0,openingTransportWorkers=Math.ceil(transportEffort/(base*transportEffortScale(world)))
  if(openingTransportWorkers>openingWorkers)throw RangeError('transport over opening labor budget')
  // Trade precedes migration in the old annual ordering. Reserve the full
  // workload against post-move labor as far as possible; if the workforce
  // shrank below it, leave zero for all subsequent local activities.
  const transport=Math.min(workforce,openingTransportWorkers)
  return [t.id,{workforce,openingWorkers,openingTransportWorkers,transportKcal,...(world.prototypePublicFinance?{transportEffort}:{}),transport,farm:0,extraction:0,industry:0,retail:0,services:0,...(world.prototypeCommodityMarket?{commodityProduction:0,commodityTransport:0}:{}),...(world.prototypeToolEconomy?{toolIndustry:0,toolTransport:0}:{}),...(world.prototypeFacilityEconomy?{construction:0}:{}),...(world.prototypeMerchantFacilities?{facilityTransport:0}:{}),...(world.prototypeQuarterlyWork?{awayWork:0}:{}),remaining:workforce-transport}]
 }))
}
export function takeLocalLabor(row,sector,n){
 count(n,'labor units');if(!row||!['farm','extraction','industry','retail','services','commodityProduction','commodityTransport','toolIndustry','toolTransport','construction','facilityTransport','awayWork'].includes(sector)||!Object.hasOwn(row,sector)||n>row.remaining)throw RangeError('shared local labor budget exceeded')
 row[sector]+=n;row.remaining-=n;return n
}
export function farmLaborRequirement(area,areaPerWorker){
 nonnegative(area,'farm area');if(!(areaPerWorker>0))throw RangeError('positive farm area per worker')
 return count(Math.max(0,Math.ceil(area/areaPerWorker-1e-9)),'farm workers')
}
// Use only previous realized yield/area to release excess farm labor.
// Preserve 125% of annual needs and last year's food exports where possible;
// limit annual area contraction to 25% of the previously cultivated area.
export function householdFarmArea(tile,ceiling,workers,areaPerWorker,demand,tradeResponsive=false){
 const cap=Math.min(ceiling,workers*areaPerWorker),e=tile.annualFoodEvidence,previous=tile.environment?.cultivatedKm2
 if(!e||!(previous>0)||!(e.harvest>0))return cap
 // Do not treat temporary aid as a durable export industry or abandon local
 // food production based on hypothetical revenue. Only realized private
 // imports from a fully fed prior year can release some farm labor.
 const reliableImports=tradeResponsive&&e.unmet===0?Math.min(demand*.5,e.imports*.75):0
 const fish=tile.annualFoodClimateEvidence?.fishingKcal??0,crop=e.harvest-fish
 if(!(crop>0))return cap
 const target=Math.max(0,demand*1.25+e.exports+(tradeResponsive?(tile.publicFinanceEvidence?.foodTax??0):0)-reliableImports-fish),needed=previous*target/crop
 return Math.min(cap,Math.max(previous*.75,needed))
}
export function recipeLocalTile(recipe){
 const outputs=recipe.outputs.filter(x=>x.id.startsWith('goods:'))
 if(outputs.length!==1)throw RangeError('local industry needs one tile-owned finished goods output')
 return outputs[0].id.slice(6)
}
function orderVolume(limit,budget,cost){
 let lo=0,hi=count(limit,'order limit')
 while(lo<hi){const mid=lo+Math.ceil((hi-lo)/2);if(cost(mid)<=budget)lo=mid;else hi=mid-1}
 return lo
}
export function householdFoodReserve({population,food,harvest,openingPopulation,dailyEnergy,forecastShare,quote,baseLot,scale}){
 const forecast=Math.floor(harvest*forecastShare*Math.min(1,population/Math.max(1,openingPopulation)))
 const need=Math.max(0,Math.ceil(population*dailyEnergy*360)-food-forecast)
 return count(Math.ceil(need*quote*scale/baseLot),'household future food reserve')
}
// All orders are capped by actual consumption, actual stock and residual
// labor. Local sales never charge an imported staple twice; its retail
// handling alone can be purchased. Nonfood services use paid days only.
export function localHouseholdOrders({foodConsumed,localHarvestConsumed,population,liquidity,unmet,reserve,workers,quote,baseLot,scale,policy,incomingWorkDays=0}){
 for(const [v,k] of [[foodConsumed,'consumed'],[localHarvestConsumed,'local consumed'],[population,'population'],[liquidity,'cash'],[unmet,'unmet'],[reserve,'reserve'],[workers,'workers']])count(v,k)
 if(localHarvestConsumed>foodConsumed||!(quote>0)||!(baseLot>0))throw RangeError('local food orders')
 const foodCost=q=>count(Math.ceil(q*quote*scale/baseLot),'local food payment')
 const retailCost=q=>count(Math.ceil(q*quote*scale*policy.retailRate/baseLot),'retail payment')
 const cap=count(workers*policy.retailKcalPerWorker,'retail capacity')
 let available=liquidity
 const retailLocal=orderVolume(Math.min(localHarvestConsumed,cap),available,q=>foodCost(q)+retailCost(q))
 const farmRetail=foodCost(retailLocal),retailLocalPay=retailCost(retailLocal);available-=farmRetail+retailLocalPay
 // Food received from opening stocks or imports has already been obtained.
 // Sell only a distinct local retail service, not a second wholesale lot.
 const retailOther=orderVolume(Math.min(foodConsumed-localHarvestConsumed,cap-retailLocal),available,retailCost)
 const retailOtherPay=retailCost(retailOther);available-=retailOtherPay
 const directLocal=orderVolume(localHarvestConsumed-retailLocal,available,foodCost),farmDirect=foodCost(directLocal);available-=farmDirect
 const retailWorkDays=Math.ceil((retailLocal+retailOther)*360/policy.retailKcalPerWorker),retailWorkers=Math.ceil(retailWorkDays/360)
 // Basic nonfood materials actually leave the finished-goods stock. As
 // the good is also the settlement medium, do NOT invent a sale of itself
 // or a second producer receipt. Distinct goods markets are a later layer.
 const discretionary=unmet>0?0:Math.max(0,available-reserve)
 const goodsUse=Math.min(discretionary,count(Math.floor(population*policy.goodsUsePerResident*scale),'nonfood material demand'))
 const serviceCost=n=>count(Math.ceil(n*policy.serviceGoodsPerDay*scale),'service payment')
 const serviceDays=orderVolume(Math.min(Math.max(0,count(population*policy.serviceDaysPerResident,'service demand')-count(incomingWorkDays,'incoming service days')),(workers-retailWorkers)*360),discretionary-goodsUse,serviceCost)
 const servicePay=serviceCost(serviceDays),serviceWorkers=Math.ceil(serviceDays/360)
 const farmPay=farmRetail+farmDirect,retailPay=retailLocalPay+retailOtherPay,total=farmPay+retailPay+servicePay
 return {retailLocal,retailOther,directLocal,goodsUse,retailWorkDays,foodMarketed:retailLocal+directLocal,retailFoodHandled:retailLocal+retailOther,serviceDays,farmPay,retailPay,servicePay,total,retailWorkers,serviceWorkers}
}
export function planLocalHouseholdEconomy(world,snapshot,{labor,food,priceQuotes,dailyEnergy,external=new Map(),quarterlyWork=null}){
 const operations=[],rows=new Map()
 if(!world.prototypeHouseholdEconomy)return {operations,rows,next:snapshot}
 const scale=goodsScale(world),policy=world.prototypeHouseholdEconomy,baseLot=world.prototypeFoodCommerce.maxKcalPerGoods
 for(const tile of world.tiles){
  const id=tile.id,home='goods:'+id,l=labor.get(id),e=food.get(id),quote=priceQuotes.get(id).foodQuote,population=snapshot.population.get(id),liquidity=count(snapshot.industrialInventory.get(home),'local cash')
  const reserve=householdFoodReserve({population,food:snapshot.food.get(id),harvest:e.harvest,openingPopulation:e.openingPopulation,dailyEnergy,forecastShare:world.prototypeFoodCommerce.forecastShare,quote,baseLot,scale})
  const localHarvestConsumed=Math.min(e.harvest,Math.max(0,e.consumed-e.openingFood))
  const o=localHouseholdOrders({foodConsumed:e.consumed,localHarvestConsumed,population,liquidity,unmet:e.unmet,reserve,workers:l.remaining,quote,baseLot,scale,policy,incomingWorkDays:quarterlyWork?.rows.get(id)?.incomingDays??0})
  takeLocalLabor(l,'retail',o.retailWorkers);takeLocalLabor(l,'services',o.serviceWorkers)
  // One explicit annual spending pass, then income distribution. No repeated
  // circulation, no minting, and no new inventory from consuming kcal.
  const providers=[['farm',o.farmPay],['retail',o.retailPay],['service',o.servicePay]]
  for(const [sector,n] of providers){const account=localIncomeId(id,sector);if(snapshot.industrialInventory.get(account)!==0)throw RangeError('nonzero local clearing balance');if(n)operations.push({kind:'moveIndustrialStock',from:home,to:account,amount:n})}
  for(const [sector,n] of providers)if(n)operations.push({kind:'moveIndustrialStock',from:localIncomeId(id,sector),to:home,amount:n})
  if(o.goodsUse)operations.push({kind:'industrialStockFlow',source:home,produced:0,consumed:o.goodsUse,discarded:0})
  rows.set(id,{...l,...o,...(world.prototypeQuarterlyWork?{incomingWorkDays:quarterlyWork?.rows.get(id)?.incomingDays??0}:{}),...(external.get(id)??{externalGoodsReceived:0,externalGoodsPaid:0,goodsProduced:0}),year:world.year+1,population,liquidity,foodConsumed:e.consumed,localHarvestConsumed,unmet:e.unmet,reserve,quote,householdIncome:o.total,householdNetSpending:o.goodsUse})
 }
 // Clearing accounts return to zero. Only actual nonfood material use
 // consumes stock. Verify each movement in a detached preview.
 if(!operations.length)return {operations,rows,next:snapshot}
 const ledger=new ConservationLedger(snapshot);ledger.commit('local-household-preview:'+world.year,operations)
 return {operations,rows,next:ledger.snapshot()}
}
export function applyLocalHouseholdEvidence(world,rows){
 if(!world.prototypeHouseholdEconomy)return
 for(const t of world.tiles){
  const e=rows.get(t.id);t.localEconomyEvidence=e
  const sectors=t.localEconomySectors??={}
  for(const [sector,receipts,activity] of [['farm',e.farmPay,e.foodMarketed],['retail',e.retailPay,e.retailWorkDays],['service',e.servicePay,e.serviceDays]]){
   let r=sectors[sector]
   if(!r&&receipts>0)r=sectors[sector]={formedYear:world.year,lastActiveYear:world.year,lifetimeReceipts:0}
   if(!r)continue
   r.status=receipts>0?'active':'dormant';r.annualReceipts=receipts;r.annualActivity=activity
   if(receipts>0)r.lastActiveYear=world.year
   r.lifetimeReceipts=count(r.lifetimeReceipts+receipts,'lifetime local sector receipts')
  }
 }
}
export function validateLocalHouseholdEconomy(world,snapshot){
 if(!world.prototypeHouseholdEconomy)return
 const settings=world.prototypeHouseholdEconomy
 if(goodsScale(world)!==100||!world.prototypeRegionalPrices||!(settings.retailRate>0)||!Number.isFinite(settings.retailRate)||!(settings.serviceGoodsPerDay>0)||!Number.isFinite(settings.serviceGoodsPerDay)||!count(settings.retailKcalPerWorker,'retail capacity'))throw RangeError('local market settings')
 count(settings.serviceDaysPerResident,'service demand');nonnegative(settings.goodsUsePerResident,'nonfood demand')
 for(const t of world.tiles){
  for(const sector of localIncomeSectors)if(snapshot.industrialInventory.get(localIncomeId(t.id,sector))!==0)throw RangeError('uncleared local sector account')
  if(world.year===0)continue
  const e=t.localEconomyEvidence
  if(!e||e.year!==world.year)throw RangeError('local economy year')
  for(const k of ['workforce','openingWorkers','openingTransportWorkers','transportKcal','transport','farm','extraction','industry','retail','services','remaining','population','liquidity','foodConsumed','localHarvestConsumed','unmet','reserve','householdIncome','householdNetSpending','goodsUse','retailWorkDays','externalGoodsReceived','externalGoodsPaid','goodsProduced','retailLocal','retailOther','directLocal','foodMarketed','retailFoodHandled','serviceDays','farmPay','retailPay','servicePay','total','retailWorkers','serviceWorkers'])count(e[k],k)
  if(e.transport!==Math.min(e.workforce,e.openingTransportWorkers)||e.openingTransportWorkers>e.openingWorkers||e.openingTransportWorkers!==Math.ceil((world.prototypePublicFinance?count(e.transportEffort,"transport effort"):e.transportKcal)/(world.prototypeFoodCommerce.perWorkingAgeKcal*transportEffortScale(world)))||e.transport+e.farm+e.extraction+e.industry+e.retail+e.services+(e.commodityProduction??0)+(e.commodityTransport??0)+(e.toolIndustry??0)+(e.toolTransport??0)+(e.construction??0)+(e.facilityTransport??0)+(e.awayWork??0)+(e.transportConstruction??0)+(e.merchantConstruction??0)+(e.warehouseConstruction??0)+count(e.merchantHandling??0,'merchant handling')+count(e.merchantProcurement??0,'merchant procurement')+e.remaining!==e.workforce||e.retail!==e.retailWorkers||e.services!==e.serviceWorkers||e.householdIncome!==e.total||e.householdNetSpending!==e.goodsUse||e.total+e.goodsUse>e.liquidity||e.population!==snapshot.population.get(t.id)||e.foodConsumed!==t.annualFoodEvidence?.consumed||e.unmet!==t.annualFoodEvidence?.unmet||e.localHarvestConsumed>t.annualFoodEvidence.harvest)throw RangeError('local economy evidence mismatch')
  const r=t.regionalPriceEvidence
  if(r?.year===world.year&&(e.quote!==r.foodQuote||e.externalGoodsReceived!==r.goodsFromFoodSales+r.goodsFromCarrierServices-(r.retainedEntrepreneurGoods??0)+(r.corridorPurchasingGoods??0)+(r.corridorRoadFundsAdded??0)||e.externalGoodsPaid!==r.goodsSpentOnFood||e.goodsProduced!==r.goodsProduced))throw RangeError('local and regional economic journal mismatch')
  const sectors=t.localEconomySectors??{}
  for(const [sector,receipts,activity] of [['farm',e.farmPay,e.foodMarketed],['retail',e.retailPay,e.retailWorkDays],['service',e.servicePay,e.serviceDays]]){
   const row=sectors[sector]
   if(!row){if(receipts>0)throw RangeError('missing active local sector');continue}
   if(!count(row.formedYear,'sector start')||row.formedYear>row.lastActiveYear||row.lastActiveYear>world.year||row.annualReceipts!==receipts||row.annualActivity!==activity||row.status!==(receipts>0?'active':'dormant')||receipts>0&&row.lastActiveYear!==world.year||count(row.lifetimeReceipts,'sector lifetime')<receipts)throw RangeError('local sector evidence mismatch')
  }
  const expected=localHouseholdOrders({foodConsumed:e.foodConsumed,localHarvestConsumed:e.localHarvestConsumed,population:e.population,liquidity:e.liquidity,unmet:e.unmet,reserve:e.reserve,workers:e.retail+e.services+e.remaining+(e.warehouseConstruction??0)+(e.merchantProcurement??0),quote:e.quote,baseLot:world.prototypeFoodCommerce.maxKcalPerGoods,scale:goodsScale(world),policy:world.prototypeHouseholdEconomy,incomingWorkDays:e.incomingWorkDays??0})
  for(const [k,v] of Object.entries(expected))if(e[k]!==v)throw RangeError('local order evidence mismatch')
 }
}

// A deliberately small migration signal from last year's observed paid
// local work. Gross internal receipts are not added to regional wealth.
// Convert income per service workday to food equivalents, then discount by
// job accessibility and actual nutritional sufficiency. A high price alone
// does not attract migrants; neither does a single highly paid worker.
export function localMarketAttraction(world,tile){
 const e=tile.localEconomyEvidence,f=tile.annualFoodEvidence
 if(!world.prototypeHouseholdEconomy||!e||e.year!==world.year||!f||!e.workforce||!f.demand||!f.openingPopulation)return 0
 const days=e.retailWorkDays+e.serviceDays
 if(!days)return 0
 const dailyNeed=f.demand/(f.openingPopulation*360)
 const wageKcal=(e.retailPay+e.servicePay)*world.prototypeFoodCommerce.maxKcalPerGoods/(goodsScale(world)*e.quote*days)
 return Math.min(1,days/(e.workforce*360))*Math.min(1,wageKcal/dailyNeed)*Math.min(1,f.consumed/f.demand)
}

