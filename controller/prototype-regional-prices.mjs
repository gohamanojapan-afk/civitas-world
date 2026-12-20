// Integrated 237. Reference quotes in existing finished goods per base food
// lot (default 1M kcal), not fiat currency and not observed clearing prices.
// SM04 §§27,31,32: reuse foodPriceAfter, foodTradeMargin; use physical opening
// supply and previous committed harvest only. Nutritional need is distinct
// from affordable purchase. Quotes never mint goods or food.
import {count,fraction,nonnegative} from '../engine/src/models/numeric.mjs'
import {foodPriceAfter,foodTradeMargin} from '../engine/src/models/sm04.mjs'
import {foodCommerceForecast,foodGoodsSettlement} from './prototype-food-commerce.mjs'
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
export function regionalPriceAfter({prior,demand,supply,inventorySignal,transactionPrice=null},{speed,inventoryWeight,transactionWeight,minPrice,maxPrice}){
 nonnegative(demand,'price demand');nonnegative(supply,'price supply')
 if(!(minPrice>0)||maxPrice<minPrice||!Number.isFinite(maxPrice)||!(prior>0)||!Number.isFinite(prior))throw RangeError('positive reference price')
 const anchor=transactionPrice===null?0:clamp(Math.log(transactionPrice/prior),-2,2)
 return clamp(foodPriceAfter(prior,demand,supply,1,[clamp(inventorySignal,-1,1),anchor,0],[speed,inventoryWeight,transactionWeight,0],1),minPrice,maxPrice)
}
export function createRegionalPriceQuotes(world,ledger,dailyEnergy){
 const p=world.prototypeRegionalPrices;if(!p)return null
 const base=world.prototypeFoodCommerce.maxKcalPerGoods,quotes=new Map()
 for(const t of world.tiles){
  const pop=ledger.population.get(t.id),demand=count(Math.ceil(pop*dailyEnergy*360),'annual price demand'),stock=ledger.food.get(t.id),prior=t.regionalPriceEvidence?.foodQuote??1
  const forecast=foodCommerceForecast(t,pop,world.year,world.prototypeFoodCommerce.forecastShare)
  const last=t.regionalPriceEvidence,volume=(last?.foodSold??0)+(last?.foodBought??0),value=(last?.goodsFromFoodSales??0)+(last?.goodsSpentOnFood??0)
  const observed=volume>0&&value>0?value*base/volume:null
  // At year zero no actual harvest is known. Empty tiles have no active
  // household market; their old indicative quote is retained, not a bid.
  const foodQuote=world.year===0?1:!demand?prior:regionalPriceAfter({prior,demand,supply:stock+forecast,inventorySignal:1-stock/demand,transactionPrice:observed},p)
  // A local carrier prices one completed passage in goods. Food costs
  // affect the quote, and the actual buyer must accept and finance all legs.
  const serviceQuote=clamp(Math.ceil(foodQuote*p.serviceCostFactor),1,p.maxServiceGoods)
  quotes.set(t.id,{foodQuote,serviceQuote,demand,forecast,openingGoods:ledger.industrialInventory.get('goods:'+t.id)??0})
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
const fresh=q=>({...q,foodSold:0,foodBought:0,goodsFromFoodSales:0,goodsSpentOnFood:0,goodsFromCarrierServices:0,goodsProduced:0,mineralGoodsProduced:0,craftGoodsProduced:0})
export function commitRegionalPriceEvidence(world,quotes,exchanges,recipes,results,closingStock){
 if(!quotes)return
 const rows=new Map([...quotes].map(([id,q])=>[id,fresh(q)])),add=(id,k,n)=>{const r=rows.get(id);if(!r)throw RangeError('unknown regional price tile');r[k]=count(r[k]+n,k)}
 for(const x of exchanges){
  add(x.donor,'foodSold',x.food);add(x.recipient,'foodBought',x.food);add(x.donor,'goodsFromFoodSales',x.goods);add(x.recipient,'goodsSpentOnFood',x.goods)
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
 for(const t of world.tiles){const r=rows.get(t.id);t.regionalPriceEvidence={year:world.year,...r,closingGoods:closingStock.industrialInventory.get('goods:'+t.id)??0}}
 validateRegionalPriceEvidence(world,closingStock)
}
export function validateRegionalPriceEvidence(world,snapshot){
 if(!world.prototypeRegionalPrices||world.year===0)return
 const p=world.prototypeRegionalPrices;let buyers=0n,sellers=0n,foodBought=0n,foodSold=0n
 for(const t of world.tiles){
  const x=t.regionalPriceEvidence;if(!x||x.year!==world.year||!Number.isFinite(x.foodQuote)||x.foodQuote<p.minPrice||x.foodQuote>p.maxPrice||!count(x.serviceQuote,'service quote')||x.serviceQuote>p.maxServiceGoods)throw RangeError('invalid regional quote evidence')
  for(const k of ['demand','forecast','openingGoods','closingGoods','foodSold','foodBought','goodsFromFoodSales','goodsSpentOnFood','goodsFromCarrierServices','goodsProduced','mineralGoodsProduced','craftGoodsProduced'])count(x[k],k)
  if(snapshot&&x.closingGoods!==(snapshot.industrialInventory.get('goods:'+t.id)??0))throw RangeError('regional goods inventory mismatch')
  if(t.annualFoodEvidence?.year===world.year&&(x.foodSold!==t.annualFoodEvidence.exports||x.foodBought!==t.annualFoodEvidence.imports))throw RangeError('regional food journal mismatch')
  if(x.mineralGoodsProduced+x.craftGoodsProduced>x.goodsProduced)throw RangeError('production income mismatch')
  buyers+=BigInt(x.goodsSpentOnFood);sellers+=BigInt(x.goodsFromFoodSales)+BigInt(x.goodsFromCarrierServices);foodBought+=BigInt(x.foodBought);foodSold+=BigInt(x.foodSold)
 }
 if(buyers!==sellers||foodBought!==foodSold)throw RangeError('regional settlement evidence mismatch')
}
