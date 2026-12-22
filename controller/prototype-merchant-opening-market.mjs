import {createRegionalPriceQuotes} from './prototype-regional-prices.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {planMerchantRegionalOpening} from './prototype-merchant-opening.mjs'
import {merchantFoodId} from './prototype-merchant-stock.mjs'

// Input is the post-climate snapshot. Handling limits must be supplied
// by the shared labor planner; no free handling capacity is created here.
export function planMerchantOpeningMarket(world,ledger,dailyEnergy,handlingByTile,buyerReserves=new Map(),openingQuotes=null){
 const quotes=createRegionalPriceQuotes(world,ledger,dailyEnergy)
 if(!quotes||!world.prototypeFoodCommerce)throw RangeError('regional price model required')
 const operations=[],rows=new Map()
 for(const t of world.tiles){
  const stock=ledger.food.get(merchantFoodId(t.id))
  if(stock===undefined)throw RangeError('merchant stock missing')
  if(!stock)continue
  const q=quotes.get(t.id),quote=openingQuotes?.get(t.id)?.foodQuote??q.foodQuote
  const handling=handlingByTile.get(t.id)??0
  const demand=Math.max(0,q.demand-ledger.food.get(t.id)-q.forecast)
  const result=planMerchantRegionalOpening(world,{state:ledger},{tileId:t.id,demand,handling,quote,scale:goodsScale(world),baseLot:world.prototypeFoodCommerce.maxKcalPerGoods,buyerReserve:buyerReserves.get(t.id)??0,spoilageAlreadyApplied:true})
  operations.push(...result.operations)
  rows.set(t.id,{demand,quote,handling,buyerCash:Math.max(0,ledger.industrialInventory.get('goods:'+t.id)-(buyerReserves.get(t.id)??0)),quantity:result.plan.sale.quantity,payment:result.plan.sale.payment})
 }
 return {operations,rows}
}

 // Reserve actual worker-years on a detached shared labor budget.
 // Caller publishes the returned budget only after successful settlement.
export function planLaborLimitedMerchantOpening(world,ledger,dailyEnergy,sharedLabor,buyerReserves=new Map(),openingQuotes=null){
 const rate=world.prototypeFoodCommerce?.perWorkingAgeKcal
 if(!Number.isSafeInteger(rate)||rate<=0)throw RangeError('invalid merchant handling productivity')
 const labor=structuredClone(sharedLabor),handling=new Map()
 for(const [id,row] of labor){
  if(!Number.isSafeInteger(row.remaining)||row.remaining<0)throw RangeError('invalid remaining labor')
  const capacity=row.remaining*rate
  if(!Number.isSafeInteger(capacity))throw RangeError('handling capacity overflow')
  handling.set(id,capacity)
 }
 const market=planMerchantOpeningMarket(world,ledger,dailyEnergy,handling,buyerReserves,openingQuotes)
 for(const [id,row] of market.rows){
  const workers=Math.ceil(row.quantity/rate),budget=labor.get(id)
  if(!budget||workers>budget.remaining)throw RangeError('merchant handling exceeds labor')
  budget.remaining-=workers
  if(workers)budget.merchantHandling=(budget.merchantHandling??0)+workers
  row.handlingWorkers=workers
 }
 return {...market,labor}
}
