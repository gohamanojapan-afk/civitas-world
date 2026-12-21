import {createRegionalPriceQuotes} from './prototype-regional-prices.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {planMerchantRegionalOpening} from './prototype-merchant-opening.mjs'
import {merchantFoodId} from './prototype-merchant-stock.mjs'

// Input is the post-climate snapshot. Handling limits must be supplied
// by the shared labor planner; no free handling capacity is created here.
export function planMerchantOpeningMarket(world,ledger,dailyEnergy,handlingByTile,buyerReserves=new Map()){
 const quotes=createRegionalPriceQuotes(world,ledger,dailyEnergy)
 if(!quotes||!world.prototypeFoodCommerce)throw RangeError('regional price model required')
 const operations=[],rows=new Map()
 for(const t of world.tiles){
  const stock=ledger.food.get(merchantFoodId(t.id))
  if(stock===undefined)throw RangeError('merchant stock missing')
  if(!stock)continue
  const q=quotes.get(t.id)
  const handling=handlingByTile.get(t.id)??0
  const demand=Math.max(0,q.demand-ledger.food.get(t.id)-q.forecast)
  const result=planMerchantRegionalOpening(world,{state:ledger},{tileId:t.id,demand,handling,quote:q.foodQuote,scale:goodsScale(world),baseLot:world.prototypeFoodCommerce.maxKcalPerGoods,buyerReserve:buyerReserves.get(t.id)??0,spoilageAlreadyApplied:true})
  operations.push(...result.operations)
  rows.set(t.id,{demand,quote:q.foodQuote,quantity:result.plan.sale.quantity,payment:result.plan.sale.payment})
 }
 return {operations,rows}
}
