// Integrated 237. Reference quotes in existing finished goods per base food
// lot (default 1M kcal), not fiat currency and not observed clearing prices.
// SM04 §§27,31,32: reuse foodPriceAfter, foodTradeMargin; use physical opening
// supply and previous committed harvest only. Nutritional need is distinct
// from affordable purchase. Quotes never mint goods or food.
import {goodsScale} from './prototype-goods-units.mjs'
import {roadFundId,foodFirstRoadAllocation} from './prototype-corridor-commerce.mjs'
import {count,fraction,nonnegative} from '../engine/src/models/numeric.mjs'
import {foodPriceAfter,foodTradeMargin} from '../engine/src/models/sm04.mjs'
import {foodCommerceForecast,foodGoodsSettlement} from './prototype-food-commerce.mjs'
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
export function regionalPriceAfter({prior,demand,supply,inventorySignal,transactionPrice=null,tradeSignal=0},{speed,inventoryWeight,transactionWeight,minPrice,maxPrice,tradeWeight=0}){
 nonnegative(demand,'price demand');nonnegative(supply,'price supply')
 if(!(minPrice>0)||maxPrice<minPrice||!Number.isFinite(maxPrice)||!(prior>0)||!Number.isFinite(prior))throw RangeError('positive reference price')
 const anchor=transactionPrice===null?0:clamp(Math.log(transactionPrice/prior),-2,2)
 return clamp(foodPriceAfter(prior,demand,supply,1,[clamp(inventorySignal,-1,1),anchor,clamp(tradeSignal,-1,1)],[speed,inventoryWeight,transactionWeight,tradeWeight],1),minPrice,maxPrice)
}
export function createRegionalPriceQuotes(world,ledger,dailyEnergy){
 const p=world.prototypeRegionalPrices;if(!p)return null
 const base=world.prototypeFoodCommerce.maxKcalPerGoods,quotes=new Map()
 for(const t of world.tiles){
  const pop=ledger.population.get(t.id),demand=count(Math.ceil(pop*dailyEnergy*360),'annual price demand'),stock=ledger.food.get(t.id),prior=t.regionalPriceEvidence?.foodQuote??1
  const forecast=foodCommerceForecast(t,pop,world.year,world.prototypeFoodCommerce.forecastShare)
  const last=t.regionalPriceEvidence,volume=(last?.foodSold??0)+(last?.foodBought??0),value=(last?.goodsFromFoodSales??0)+(last?.goodsSpentOnFood??0)
  const observed=volume>0&&value>0?value*base/(volume*goodsScale(world)):null
  // At year zero no actual harvest is known. Empty tiles have no active
  // household market; their old indicative quote is retained, not a bid.
  const feedback=world.prototypeInformalTrade?.priceFeedback??0
  const tradeSignal=feedback&&demand?((last?.informalFoodSold??0)-(last?.informalFoodBought??0)+(last?.corridorFoodSold??0)-(last?.corridorFoodBought??0))/demand:0
  const foodQuote=world.year===0?1:!demand?prior:regionalPriceAfter({prior,demand,supply:stock+forecast,inventorySignal:1-stock/demand,transactionPrice:observed,tradeSignal},{...p,tradeWeight:feedback})
  // A local carrier prices one completed passage in goods. Food costs
  // affect the quote, and the actual buyer must accept and finance all legs.
  const serviceQuote=clamp(Math.ceil(foodQuote*p.serviceCostFactor),1,p.maxServiceGoods)
  quotes.set(t.id,{foodQuote,serviceQuote,demand,forecast,...(world.prototypeCorridorTrade?{openingRoadFundGoods:ledger.industrialInventory.get(roadFundId(t.id))??0,priorLifetimeCorridorFreightGoods:last?.lifetimeCorridorFreightGoods??0}:{}),openingGoods:ledger.industrialInventory.get('goods:'+t.id)??0})
 }
 return quotes
}
// Round only at the physical settlement boundary. Buy at the seller's
// reservation quote, subject to the buyer's landed willingness-to-pay and
// actual stock of goods. Price paid includes carrier receipts; no credit.
export function pricedFoodSettlement({surplus,demand,capacity,availableGoods,feeGoods,baseLot,sellerPrice,buyerPrice}){
 count(feeGoods,'carrier goods');count(baseLot,'base lot')
 if(!baseLot||![sellerPrice,buyerPrice].every(x=>Number.isFinite(x)&&x>0))throw RangeError('invalid regional quote')
 if(availableGoods<=feeGoods)return {amount:0,goods:0,reason:'no-payment-goods'}
 const lot=Math.max(1,Math.floor(baseLot/sellerPrice)),available=availableGoods-feeGoods
 const draft=foodGoodsSettlement(surplus,demand,capacity,available,lot)
 if(!draft.amount)return {...draft,reason:'no-price-volume'}
 const accept=x=>x.amount>0&&foodTradeMargin({destinationPrice:buyerPrice,originPrice:x.goods*baseLot/x.amount,transportCost:feeGoods*baseLot/x.amount,riskCost:0})>=-Math.max(1,buyerPrice)*2/baseLot
 if(accept(draft))return {...draft,reason:null}
 const full=Math.floor(draft.amount/lot)*lot,rounded={amount:full,goods:Math.floor(full/lot)}
 if(accept(rounded))return {...rounded,reason:null}
 return {amount:0,goods:0,reason:'no-price-margin'}
}
const fresh=(q,informal,corridor)=>({...q,...(corridor?{corridorFoodBought:0,corridorFoodSold:0,corridorFoodHandled:0,corridorSourceGoods:0,corridorGoodsSpent:0,corridorFreightGoods:0,corridorMarginGoods:0,corridorRoadFundsAdded:0,corridorPurchasingGoods:0,lifetimeCorridorFreightGoods:q.priorLifetimeCorridorFreightGoods}:{}),...(informal?{informalFoodSold:0,informalFoodBought:0,informalGoodsReceived:0,informalGoodsSpent:0,informalFreightQuoteWeighted:0}:{}),foodSold:0,foodBought:0,goodsFromFoodSales:0,goodsSpentOnFood:0,goodsFromCarrierServices:0,goodsProduced:0,mineralGoodsProduced:0,craftGoodsProduced:0})
export function commitRegionalPriceEvidence(world,quotes,exchanges,recipes,results,closingStock,roadSpend=new Map(),roadAllocation=new Map()){
 if(!quotes)return
 const rows=new Map([...quotes].map(([id,q])=>[id,{...fresh(q,world.prototypeInformalTrade,world.prototypeCorridorTrade),...(world.prototypeEntrepreneur?{retainedEntrepreneurGoods:0}:{})}])),add=(id,k,n)=>{const r=rows.get(id);if(!r)throw RangeError('unknown regional price tile');r[k]=count(r[k]+n,k)}
 for(const x of exchanges){
  add(x.donor,'foodSold',x.food);add(x.recipient,'foodBought',x.food);add(x.donor,'goodsFromFoodSales',x.goods);add(x.recipient,'goodsSpentOnFood',x.goods)
  if(x.informalTrade){
   if(!world.prototypeInformalTrade||x.carrierFees?.length||!Number.isFinite(x.informalTransportQuote)||x.informalTransportQuote<0)throw RangeError('unverified informal delivery')
   add(x.donor,'informalFoodSold',x.food);add(x.recipient,'informalFoodBought',x.food);add(x.donor,'informalGoodsReceived',x.goods);add(x.recipient,'informalGoodsSpent',x.goods)
   // Quote decomposition only; the seller/peddler receives the actual total
   // integer goods transfer. Do not invent a second fee transfer.
   const r=rows.get(x.recipient);r.informalFreightQuoteWeighted=nonnegative(r.informalFreightQuoteWeighted+x.informalTransportQuote*x.food,'weighted freight quote')
  }
  if(x.corridorTrade){
   if(!world.prototypeCorridorTrade||!Array.isArray(x.routeTileIds)||x.routeTileIds[0]!==x.donor||x.routeTileIds.at(-1)!==x.recipient||x.corridorReceipts.length!==x.routeTileIds.length-2||new Set(x.routeTileIds).size!==x.routeTileIds.length)throw RangeError('unverified corridor receipt')
   const path=x.routeTileIds,base=x.goods;let paid=base
   add(x.donor,'corridorFoodSold',x.food);add(x.donor,'corridorSourceGoods',base);add(x.recipient,'corridorFoodBought',x.food);add(x.recipient,'corridorGoodsSpent',x.buyerGoods)
   for(const [i,r] of x.corridorReceipts.entries()){
    if(r.tileId!==path[i+1]||r.roadGoods>r.freightGoods||world.prototypeCorridorTrade.allocation==='food-first'&&r.roadGoods!==0)throw RangeError('corridor receipt mismatch')
    const row=rows.get(r.tileId)
    add(r.tileId,'corridorFoodHandled',x.food);add(r.tileId,'corridorFreightGoods',r.freightGoods);add(r.tileId,'corridorMarginGoods',r.marginGoods);add(r.tileId,'corridorRoadFundsAdded',r.roadGoods);add(r.tileId,'corridorPurchasingGoods',r.freightGoods-r.roadGoods+r.marginGoods)
    row.lifetimeCorridorFreightGoods=count(row.lifetimeCorridorFreightGoods+r.freightGoods,'lifetime corridor receipts');if(row.lifetimeCorridorFreightGoods!==r.lifetimeFreightGoods)throw RangeError('corridor lifetime mismatch')
    paid+=r.freightGoods+r.marginGoods
   }
   if(paid!==x.buyerGoods)throw RangeError('unbalanced corridor payment')
   add(x.recipient,'goodsSpentOnFood',paid-base)
  }
  if(x.retainedMerchantGoods!==undefined){
   if(!world.prototypeEntrepreneur||!x.temporaryCargo||x.entrepreneurAccount!=='entrepreneur-capital:'+x.donor||x.retainedMerchantGoods!==x.cargoProfit)throw RangeError('invalid retained entrepreneur receipt')
   add(x.donor,'retainedEntrepreneurGoods',x.retainedMerchantGoods)
  }
  for(const fee of x.carrierFees??[]){add(fee.tileId,'goodsFromCarrierServices',fee.goods);add(x.recipient,'goodsSpentOnFood',fee.goods)}
 }
 const batches=new Map(results.map(r=>[r.id,r.batches]))
 for(const recipe of recipes)for(const output of recipe.outputs??[]){
  if(!output.id.startsWith('goods:')||!rows.has(output.id.slice(6)))continue
  const id=output.id.slice(6),n=count((batches.get(recipe.id)??0)*output.perBatch,'realized output')
  add(id,'goodsProduced',n)
  if(recipe.inputs.some(x=>x.id.startsWith('ore-stock')))add(id,'mineralGoodsProduced',n)
  if(recipe.inputs.some(x=>x.id.startsWith('wood:')))add(id,'craftGoodsProduced',n)
 }
 for(const t of world.tiles){const r=rows.get(t.id)
  if(world.prototypeCorridorTrade?.allocation==='food-first'){
   const a=roadAllocation.get(t.id);if(!a)throw RangeError('missing food-first allocation')
   r.corridorRoadFundsAdded=a.roadGoods;r.corridorPurchasingGoods-=a.roadGoods;r.corridorFoodPriority=a
  }
  t.regionalPriceEvidence={year:world.year,...r,closingGoods:closingStock.industrialInventory.get('goods:'+t.id)??0,...(world.prototypeCorridorTrade?{corridorRoadInvestmentGoods:roadSpend.get(t.id)??0,closingRoadFundGoods:closingStock.industrialInventory.get(roadFundId(t.id))??0}: {})}}
 validateRegionalPriceEvidence(world,closingStock)
}
export function validateRegionalPriceEvidence(world,snapshot){
 if(!world.prototypeRegionalPrices||world.year===0)return
 const p=world.prototypeRegionalPrices;let buyers=0n,sellers=0n,foodBought=0n,foodSold=0n,informalBought=0n,informalSold=0n,informalPaid=0n,informalReceived=0n,corridorBought=0n,corridorSold=0n,corridorPaid=0n,corridorReceived=0n
 for(const t of world.tiles){
  const x=t.regionalPriceEvidence;if(!x||x.year!==world.year||!Number.isFinite(x.foodQuote)||x.foodQuote<p.minPrice||x.foodQuote>p.maxPrice||!count(x.serviceQuote,'service quote')||x.serviceQuote>p.maxServiceGoods)throw RangeError('invalid regional quote evidence')
  for(const k of ['demand','forecast','openingGoods','closingGoods','foodSold','foodBought','goodsFromFoodSales','goodsSpentOnFood','goodsFromCarrierServices','goodsProduced','mineralGoodsProduced','craftGoodsProduced'])count(x[k],k)
  if(world.prototypeEntrepreneur){if(count(x.retainedEntrepreneurGoods,'retained enterprise margin')>x.goodsFromCarrierServices||x.retainedEntrepreneurGoods!==t.entrepreneurEvidence?.profit)throw RangeError('retained entrepreneur receipt mismatch')}
  else if(x.retainedEntrepreneurGoods!==undefined)throw RangeError('unconfigured retained enterprise receipt')
  if(world.prototypeInformalTrade){
   for(const k of ['informalFoodSold','informalFoodBought','informalGoodsReceived','informalGoodsSpent'])count(x[k],k)
   nonnegative(x.informalFreightQuoteWeighted,'informal freight reference')
   if(x.informalFoodSold>x.foodSold||x.informalFoodBought>x.foodBought||x.informalGoodsReceived>x.goodsFromFoodSales||x.informalGoodsSpent>x.goodsSpentOnFood)throw RangeError('informal subset mismatch')
   informalBought+=BigInt(x.informalFoodBought);informalSold+=BigInt(x.informalFoodSold);informalPaid+=BigInt(x.informalGoodsSpent);informalReceived+=BigInt(x.informalGoodsReceived)
  }
  if(world.prototypeCorridorTrade){
   for(const k of ['corridorFoodBought','corridorFoodSold','corridorFoodHandled','corridorSourceGoods','corridorGoodsSpent','corridorFreightGoods','corridorMarginGoods','corridorRoadFundsAdded','corridorPurchasingGoods','lifetimeCorridorFreightGoods','priorLifetimeCorridorFreightGoods','openingRoadFundGoods','corridorRoadInvestmentGoods','closingRoadFundGoods'])count(x[k],k)
   if(x.corridorFoodSold>x.foodSold||x.corridorFoodBought>x.foodBought||x.corridorSourceGoods>x.goodsFromFoodSales||x.corridorGoodsSpent>x.goodsSpentOnFood||x.lifetimeCorridorFreightGoods!==x.priorLifetimeCorridorFreightGoods+x.corridorFreightGoods||(world.prototypeCorridorTrade.allocation==='food-first'?(!x.corridorFoodPriority||x.corridorRoadFundsAdded!==foodFirstRoadAllocation({...x.corridorFoodPriority,freight:x.corridorFreightGoods,margin:x.corridorMarginGoods,foodSpent:x.goodsSpentOnFood,scale:goodsScale(world)})||x.corridorFoodPriority.roadGoods!==x.corridorRoadFundsAdded):x.corridorRoadFundsAdded!==Math.floor(x.lifetimeCorridorFreightGoods*world.prototypeCorridorTrade.roadShare)-Math.floor(x.priorLifetimeCorridorFreightGoods*world.prototypeCorridorTrade.roadShare))||x.corridorPurchasingGoods+x.corridorRoadFundsAdded!==x.corridorFreightGoods+x.corridorMarginGoods||x.openingRoadFundGoods+x.corridorRoadFundsAdded!==x.corridorRoadInvestmentGoods+x.closingRoadFundGoods)throw RangeError('corridor allocation mismatch')
   if(world.prototypeCorridorTrade.allocation==='food-first'){
    const a=x.corridorFoodPriority
    if(a.scale!==goodsScale(world)||a.freight!==x.corridorFreightGoods||a.margin!==x.corridorMarginGoods||a.foodSpent!==x.goodsSpentOnFood||t.annualFoodEvidence?.year===world.year&&a.unmet!==t.annualFoodEvidence.unmet)throw RangeError('food-first allocation evidence mismatch')
   }
   if(snapshot&&x.closingRoadFundGoods!==snapshot.industrialInventory.get(roadFundId(t.id)))throw RangeError('road fund inventory mismatch')
   corridorBought+=BigInt(x.corridorFoodBought);corridorSold+=BigInt(x.corridorFoodSold);corridorPaid+=BigInt(x.corridorGoodsSpent);corridorReceived+=BigInt(x.corridorSourceGoods)+BigInt(x.corridorFreightGoods)+BigInt(x.corridorMarginGoods)
  }
  if(snapshot&&x.closingGoods!==(snapshot.industrialInventory.get('goods:'+t.id)??0))throw RangeError('regional goods inventory mismatch')
  if(t.annualFoodEvidence?.year===world.year&&(x.foodSold!==t.annualFoodEvidence.exports||x.foodBought!==t.annualFoodEvidence.imports))throw RangeError('regional food journal mismatch')
  if(x.mineralGoodsProduced+x.craftGoodsProduced>x.goodsProduced)throw RangeError('production income mismatch')
  buyers+=BigInt(x.goodsSpentOnFood);sellers+=BigInt(x.goodsFromFoodSales)+BigInt(x.goodsFromCarrierServices)+BigInt(x.corridorFreightGoods??0)+BigInt(x.corridorMarginGoods??0);foodBought+=BigInt(x.foodBought);foodSold+=BigInt(x.foodSold)
 }
 if(corridorBought!==corridorSold||corridorPaid!==corridorReceived)throw RangeError('corridor settlement evidence mismatch')
 if(informalBought!==informalSold||informalPaid!==informalReceived)throw RangeError('informal settlement evidence mismatch')
 if(buyers!==sellers||foodBought!==foodSold)throw RangeError('regional settlement evidence mismatch')
}
