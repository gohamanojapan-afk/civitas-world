// Integrated 269: post-consumption procurement after funded resident leases.
// Only genuinely available standard grain, residual warehouse space, capital
// above operating reserve and remaining worker-years may be exchanged.
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {count} from '../engine/src/models/numeric.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {merchantFoodId,merchantClearingId} from './prototype-merchant-stock.mjs'
import {entrepreneurId} from './prototype-entrepreneur.mjs'
import {climateFoodLossRates} from './prototype-food-climate.mjs'
import {forecastMerchantQuote} from './prototype-merchant-forecast.mjs'
import {planBudgetedMerchantProcurement} from './prototype-merchant-budget.mjs'
import {planFundedMerchantHarvest} from './prototype-merchant-funded-harvest.mjs'
import {prepareClassifiedMerchantSettlement} from './prototype-merchant-classified-settlement.mjs'

export function merchantHarvestOrder({grain,residentStock,annualNeed,leased,capacity,owned,capital,reserve,workers,rate,unmet,harvestQuote,openingQuote,priorQuote,lossRate,scale,baseLot,observedSales=null}){
 for(const [k,v] of Object.entries({grain,residentStock,annualNeed,leased,capacity,owned,capital,reserve,workers,rate,unmet,scale,baseLot}))count(v,k)
 if(observedSales!==null)count(observedSales,'observed merchant sales')
 if(!rate||!scale||!baseLot||grain>residentStock)throw RangeError('merchant procurement inputs')
 // Lease allocation protects standard grain first. Preserve a full year
 // of resident nutrition even if next year's crop forecast is optimistic.
 const surplus=unmet?0:Math.max(0,Math.min(grain-leased,residentStock-annualNeed))
 const free=Math.max(0,capacity-owned-leased),handling=count(workers*rate,'procurement handling')
 // Anchor next year's opening quotation to the observed opening price.
 // Use only already observed prior quote and closing stock coverage.
 const expectation=forecastMerchantQuote({currentQuote:openingQuote,history:[priorQuote],stockCoverage:residentStock/Math.max(1,annualNeed)})
 // Do not replenish unsold carryover purely because the indicative price
 // implies a margin. Cap replenishment by actual current-season sales.
 // A new merchant (or an entirely cleared stock) may still explore.
 const marketableSurplus=owned&&observedSales!==null?Math.min(surplus,observedSales):surplus
 const result=planBudgetedMerchantProcurement({surplus:marketableSurplus,capital,reserve,capacity:free,occupied:0,handling,quote:harvestQuote,expectedQuote:expectation.expectedQuote,lossRate,scale,baseLot})
 return {surplus,free,handling,expectedQuote:expectation.expectedQuote,expectedProfit:result.economics.expectedEconomicProfit,quantity:result.quantity,payment:result.payment,handlingWorkers:Math.ceil(result.quantity/rate),closing:count(owned+result.quantity,'closing merchant grain')}
}

export function planAnnualMerchantHarvest(world,stock,investment,classification,household,food,priceQuotes,classRows,dailyEnergy,openingRows=new Map()){
 const operations=[],rows=new Map()
 const preview=new ConservationLedger(stock)
 if(investment.operations.length)preview.commit('before-merchant-procurement',investment.operations)
 const snap=preview.snapshot(),scale=goodsScale(world),baseLot=world.prototypeFoodCommerce.maxKcalPerGoods,rate=world.prototypeFoodCommerce.perWorkingAgeKcal
 const lots=new Map(classification.food.map(r=>[r.id,r.kcal]))
 for(const t of world.tiles){
  const id=t.id,a=investment.entrepreneurStorage.rows.get(id),l=household.get(id)
  if(!a.founded||!a.capacity||!l.remaining)continue
  const input={grain:(lots.get(id)??[])[2]??0,residentStock:snap.food.get(id),annualNeed:count(Math.ceil(snap.population.get(id)*dailyEnergy*360),'resident reserve'),leased:a.protectedGrain,capacity:a.capacity,owned:snap.food.get(merchantFoodId(id)),capital:snap.industrialInventory.get(entrepreneurId(id)),reserve:a.reserve,workers:l.remaining,rate,unmet:food.get(id).unmet,harvestQuote:classRows.get(id).classes[2].quote,openingQuote:priceQuotes.get(id).foodQuote,priorQuote:t.regionalPriceEvidence?.foodQuote??priceQuotes.get(id).foodQuote,lossRate:climateFoodLossRates(t.foodClimate,world.prototypeEntrepreneurStorage.storageFactor)[2],scale,baseLot}
  input.observedSales=openingRows.get(id)?.quantity??0
  const order=merchantHarvestOrder(input)
  if(!order.quantity)continue
  const plan=planFundedMerchantHarvest({tileId:id,merchantCapital:entrepreneurId(id),residentFood:id,residentCapital:'goods:'+id,procurement:{accepted:true,...order},capital:input.capital,reserve:input.reserve,availableLabor:l.remaining,requiredLabor:order.handlingWorkers,expenses:[]})
  if(!plan.accepted)throw RangeError('unfunded merchant procurement')
  operations.push(...plan.operations)
  l.merchantProcurement=plan.laborUsed;l.remaining=plan.laborRemaining
  rows.set(id,{year:world.year+1,...input,...order})
 }
 if(!operations.length)return {operations,rows}
 const prepared=prepareClassifiedMerchantSettlement({...world,prototypeFoodClassification:classification},preview.checkpoint(),'merchant-harvest-purchase',operations)
 return {operations:prepared.operations,rows}
}
export function applyAnnualMerchantHarvest(world,plan){
 for(const t of world.tiles){
  const e=plan.rows.get(t.id)
  if(!e){delete t.merchantHarvestEvidence;continue}
  t.merchantHarvestEvidence=e;t.entrepreneurEvidence.inventoryPurchases=e.payment;t.entrepreneurEvidence.closing-=e.payment
 }
}
export function validateAnnualMerchantHarvest(world,snapshot,policy='legacy'){
 const lots=new Map((world.prototypeFoodClassification?.food??[]).map(r=>[r.id,r.kcal]))
 for(const t of world.tiles){
  const e=t.merchantHarvestEvidence,l=t.localEconomyEvidence,r=t.entrepreneurEvidence,a=t.entrepreneurStorageEvidence
  if(!e){if(l?.merchantProcurement||r?.inventoryPurchases)throw RangeError('missing merchant harvest evidence');continue}
  if(policy!=='owned'||!world.year||e.year!==world.year||r?.foundingYear==null||!e.quantity)throw RangeError('merchant harvest policy')
  if(e.observedSales!==undefined&&e.observedSales!==(t.merchantOpeningEvidence?.quantity??0))throw RangeError('merchant observed sales mismatch')
  const order=merchantHarvestOrder(e)
  const f=t.annualFoodEvidence,closingPop=snapshot.population.get(t.id)
  if(f.openingPopulation>0&&(e.annualNeed<Math.floor(Math.max(0,f.demand-1)*closingPop/f.openingPopulation)||e.annualNeed>Math.ceil(f.demand*closingPop/f.openingPopulation)))throw RangeError('merchant resident reserve evidence')
  for(const [k,v] of Object.entries(order))if(e[k]!==v)throw RangeError('merchant harvest order mismatch')
  if(e.closing!==snapshot.food.get(merchantFoodId(t.id))||e.owned!==(t.merchantOpeningEvidence?.closing??0)||e.leased!==a.protectedGrain||e.capacity!==a.capacity||e.capital!==r.closing+e.payment||e.reserve!==a.reserve||e.workers!==l.remaining+e.handlingWorkers||e.handlingWorkers!==l.merchantProcurement||e.payment!==r.inventoryPurchases||e.grain!==((lots.get(t.id)??[])[2]??0)+e.quantity||e.residentStock!==snapshot.food.get(t.id)+e.quantity||e.unmet!==t.annualFoodEvidence.unmet||e.harvestQuote!==t.classifiedFoodMarketEvidence.classes[2].quote||e.openingQuote!==t.regionalPriceEvidence.foodQuote||e.rate!==world.prototypeFoodCommerce.perWorkingAgeKcal||e.baseLot!==world.prototypeFoodCommerce.maxKcalPerGoods||e.scale!==goodsScale(world)||e.lossRate!==climateFoodLossRates(t.foodClimate,world.prototypeEntrepreneurStorage.storageFactor)[2]||e.closing+e.leased>e.capacity||snapshot.inTransit.get(merchantClearingId(t.id))!==0)throw RangeError('merchant harvest evidence reconciliation')
 }
}
