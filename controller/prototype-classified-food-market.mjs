// Phase 3a: physical class-specific private food deals, quote/demand evidence.
// Six classes share the same nutritional need, wealth and handling budgets.
// No premium production, journey decay, or class-specific public/warehouse
// contracts yet. Quotes are indicative finished goods / M kcal (not sales).
import {count} from '../engine/src/models/numeric.mjs'
import {createFoodLotTracker,foodClasses} from './prototype-food-classification.mjs'
import {residentFoodLossLots,merchantFoodLossLots} from './prototype-food-climate.mjs'
import {regionalPriceAfter,pricedFoodSettlement} from './prototype-regional-prices.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
const zeros=()=>Array(6).fill(0)
const regular=[0,2,4],premium=[1,3,5],weights=[.3,.6,.1]
export const foodMarketSettings=(seasonal=false)=>({version:1,premiumShare:.1,premiumInitialMultiplier:1.5,...(seasonal?{seasonal:true}:{})})
const sum=v=>v.reduce((a,b)=>a+b,0)
export function oneFoodLot(index,amount){if(!Number.isInteger(index)||index<0||index>=6)throw RangeError('food class');const lots=zeros();lots[index]=count(amount,'food lot');return lots}
// Resident ledger already deducted exact opening climate losses before barter.
// Reconstruct those physical lots, leaving warehouse balances intact.
function postSpoilage(world,ledger){
 const by=new Map(world.tiles.map(t=>[t.id,t])),c=world.prototypeFoodClassification
 const food=c.food.map(r=>{
  const merchant=r.id.startsWith('merchant-food:'),tile=by.get(merchant?r.id.slice('merchant-food:'.length):r.id)
  if(!tile)throw RangeError('unknown food owner')
  const loss=merchant?merchantFoodLossLots(world,tile,r.kcal):residentFoodLossLots(world,tile,r.kcal)
  return {id:r.id,kcal:r.kcal.map((v,i)=>v-loss[i])}
 }).filter(r=>sum(r.kcal)>0)
 return createFoodLotTracker({prototypeFoodClassification:{version:1,food,inTransit:c.inTransit}},ledger)
}
function allocate(demand,indices,prior){
 const raw=indices.map((i,j)=>weights[j]/prior[i]),den=sum(raw)
 const out=raw.map(v=>Math.floor(demand*v/den));out[1]+=demand-sum(out);return out
}
export function createClassifiedFoodMarket(world,ledger,aggregateQuotes,operations){
 if(!world.prototypeClassifiedFoodMarket)return null
 if(!world.prototypeFoodClimate||!aggregateQuotes)throw Error('classified market requires climate and regional quotes')
 const tracker=postSpoilage(world,ledger),scale=goodsScale(world),base=world.prototypeFoodCommerce.maxKcalPerGoods,policy=world.prototypeClassifiedFoodMarket,rows=new Map(),priorPremiumDemand=new Map()
 let cursor=0
 const sync=()=>{if(cursor<operations.length){tracker.applyOperations(operations.slice(cursor));cursor=operations.length}}
 for(const t of world.tiles){
  const q=aggregateQuotes.get(t.id),stock=tracker.lots('food',t.id),previous=t.annualFoodClimateEvidence?.harvest??zeros(),total=sum(previous)
  const forecast=total?previous.map(x=>Math.floor(q.forecast*x/total)):zeros()
  if(total)forecast[2]+=q.forecast-sum(forecast)
  const prior=t.classifiedFoodMarketEvidence?.classes.map(x=>x.quote)??foodClasses.map((_,i)=>Math.min(world.prototypeRegionalPrices.maxPrice,i%2?policy.premiumInitialMultiplier:1))
  const need=Math.max(0,q.demand-sum(stock)-sum(forecast)),available=ledger.industrialInventory.get('goods:'+t.id)??0
  // Premium is a substitution of discretionary consumption, never extra
  // nutritional need. No premium budget while the projected basic need is unmet.
  const premiumDemand=need===0?Math.min(Math.floor(q.demand*policy.premiumShare),Math.floor(available*base/(scale*Math.min(...premium.map(i=>prior[i]))))):0
  priorPremiumDemand.set(t.id,premiumDemand)
  const d=zeros(),a=allocate(q.demand-premiumDemand,regular,prior),b=allocate(premiumDemand,premium,prior)
  regular.forEach((i,j)=>d[i]=a[j]);premium.forEach((i,j)=>d[i]=b[j])
  rows.set(t.id,{demand:q.demand,classes:foodClasses.map((name,i)=>{
   const old=t.classifiedFoodMarketEvidence?.classes[i],volume=(old?.sold??0)+(old?.bought??0),observed=volume?((old?.sellerGoods??0)+(old?.buyerGoods??0))*base/(volume*scale):null,supply=stock[i]+forecast[i]
   const tradeSignal=d[i]?((old?.sold??0)-(old?.bought??0))/d[i]:0
   const quote=world.year===0||(!d[i]&&!supply)?prior[i]:regionalPriceAfter({prior:prior[i],demand:d[i],supply,inventorySignal:d[i]?1-stock[i]/d[i]:-1,transactionPrice:observed&&observed>0?observed:null,tradeSignal},{...world.prototypeRegionalPrices,tradeWeight:world.prototypeInformalTrade?.priceFeedback??0})
   return {name,quote,demand:d[i],openingStock:stock[i],forecast:forecast[i],sold:0,bought:0,sellerGoods:0,buyerGoods:0}
  })})
 }
 function offers(donor,buyer,{surplus,demand,availableGoods,buyerNeed,transportQuote=0}){
  sync()
  const stock=tracker.lots('food',donor.id),s=rows.get(donor.id),b=rows.get(buyer.id),out=[]
  const boughtPremium=premium.reduce((n,i)=>n+b.classes[i].bought,0)
  const discretionary=buyerNeed===0?Math.max(0,priorPremiumDemand.get(buyer.id)-boughtPremium):0
  for(let i=0;i<6;i++){
   const isPremium=i%2===1,ask=s.classes[i].quote+transportQuote,bid=b.classes[i].quote
   // Basic buyers may substitute discounted premium food, but are not
   // permitted to pay a premium over the normal nutritional quotation.
   const basicBid=aggregateQuotes.get(buyer.id).foodQuote
   const want=isPremium?(buyerNeed>0?demand:discretionary):demand
   const ceiling=isPremium&&buyerNeed>0?Math.min(bid,basicBid):bid
   const quantity=Math.min(stock[i],surplus,want)
   if(quantity>0&&availableGoods>0&&ceiling>=ask)out.push({index:i,surplus:Math.min(stock[i],surplus),demand:want,sourcePrice:ask,buyerPrice:ceiling})
  }
  return out.sort((x,y)=>x.sourcePrice-y.sourcePrice||y.surplus-x.surplus||x.index-y.index)
 }
 function direct(donor,buyer,args){
  for(const c of offers(donor,buyer,args)){
   const p=pricedFoodSettlement({surplus:c.surplus,demand:c.demand,capacity:args.capacity,availableGoods:args.availableGoods,feeGoods:args.feeGoods,baseLot:base,sellerPrice:c.sourcePrice*scale,buyerPrice:c.buyerPrice*scale})
   if(p.amount)return {...p,foodClass:c.index}
  }
  return {amount:0,goods:0,reason:'no-price-margin'}
 }
 function record(donor,buyer,index,quantity,received,paid){const a=rows.get(donor).classes[index],b=rows.get(buyer).classes[index];a.sold=count(a.sold+quantity,'class sold');b.bought=count(b.bought+quantity,'class bought');a.sellerGoods=count(a.sellerGoods+received,'class receipts');b.buyerGoods=count(b.buyerGoods+paid,'class paid')}
 return {rows,offers,direct,record,stockSnapshot:()=>{sync();return new Map(world.tiles.map(t=>[t.id,tracker.lots('food',t.id)]))},premiumDemand:(id,need)=>need===0?Math.max(0,priorPremiumDemand.get(id)-premium.reduce((n,i)=>n+rows.get(id).classes[i].bought,0)):0}
}
export function applyClassifiedFoodMarket(world,rows){
 if(!world.prototypeClassifiedFoodMarket)return
 if(!rows)throw Error('classified market evidence missing')
 for(const t of world.tiles)t.classifiedFoodMarketEvidence={year:world.year,...rows.get(t.id)}
 validateClassifiedFoodMarket(world)
}
export function validateClassifiedFoodMarket(world,policy){
 const enabled=world.prototypeClassifiedFoodMarket!==undefined
 if(policy!==undefined&&(enabled!==['classified','seasonal'].includes(policy)||enabled&&!!world.prototypeClassifiedFoodMarket.seasonal!==(policy==='seasonal')))throw Error('classified market policy mismatch')
 if(!enabled)return
 const p=world.prototypeClassifiedFoodMarket
 if(p.version!==1||p.premiumShare!==.1||p.premiumInitialMultiplier!==1.5||!world.prototypeFoodClimate||!world.prototypeRegionalPrices)throw Error('invalid classified market settings')
 if(!world.year)return
 const totals=foodClasses.map(()=>({sold:0n,bought:0n,paid:0n,received:0n,harvestSold:0n,harvestBought:0n}))
 for(const t of world.tiles){
  const e=t.classifiedFoodMarketEvidence,r=t.regionalPriceEvidence
  if(!e||e.year!==world.year||!Array.isArray(e.classes)||e.classes.length!==6||e.demand!==r.demand)throw Error('invalid classified food evidence')
  for(const [i,x] of e.classes.entries()){
   if(x.name!==foodClasses[i]||!Number.isFinite(x.quote)||x.quote<world.prototypeRegionalPrices.minPrice||x.quote>world.prototypeRegionalPrices.maxPrice)throw Error('invalid class quote')
   for(const k of ['demand','openingStock','forecast','sold','bought','sellerGoods','buyerGoods'])count(x[k],k)
   if(p.seasonal){for(const k of ['harvestStock','harvestSold','harvestBought'])count(x[k],k);if(x.harvestSold>x.sold||x.harvestBought>x.bought||x.harvestSold>x.harvestStock||!Number.isFinite(x.openingQuote)||x.openingQuote<world.prototypeRegionalPrices.minPrice||x.openingQuote>world.prototypeRegionalPrices.maxPrice)throw Error('invalid harvest market evidence');totals[i].harvestSold+=BigInt(x.harvestSold);totals[i].harvestBought+=BigInt(x.harvestBought)}
   totals[i].sold+=BigInt(x.sold);totals[i].bought+=BigInt(x.bought);totals[i].received+=BigInt(x.sellerGoods);totals[i].paid+=BigInt(x.buyerGoods)
  }
  for(const [k,expected] of [['demand',e.demand],['sold',r.foodSold],['bought',r.foodBought],['sellerGoods',r.goodsFromFoodSales],['buyerGoods',r.goodsSpentOnFood]])if(sum(e.classes.map(x=>x[k]))!==expected)throw Error('classified settlement mismatch '+k)
 }
 for(const x of totals)if(x.sold!==x.bought||x.harvestSold!==x.harvestBought||x.paid<x.received)throw Error('classified food trade imbalance')
}

