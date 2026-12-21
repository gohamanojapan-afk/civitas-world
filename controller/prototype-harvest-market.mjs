// Phase 3b: a second, harvest-clearing market on permitted adjacent links.
// Physical harvest precedes sale; population consumption follows. All sales
// compete for residual opening handling, edge capacity, payment and workers.
import {observeHarvestOpportunity} from './prototype-harvest-diagnostics.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {count} from '../engine/src/models/numeric.mjs'
import {createFoodLotTracker} from './prototype-food-classification.mjs'
import {climateHarvestLots} from './prototype-food-climate.mjs'
import {oneFoodLot} from './prototype-classified-food-market.mjs'
import {regionalPriceAfter,pricedFoodSettlement} from './prototype-regional-prices.mjs'
import {informalTransportQuote} from './prototype-informal-commerce.mjs'
import {transportEffortScale,transportEffortWeight} from './prototype-food-commerce.mjs'
import {goodsScale} from './prototype-goods-units.mjs'

export function harvestTradeReserve(opening,labor,id){
 // Upper bound on the provisional trial reallocation from crop workers.
 // The planner actually reserves only workers needed for a funded trial sale.
 return opening.harvestHandling?.has(id)?Math.min(Math.max(0,labor.remaining-1),Math.ceil(labor.remaining*.1)):0
}
export function planHarvestMarket(world,before,climate,opening,migrationOps,harvests,labor,population,dailyEnergy){
 const tiles=new Map(world.tiles.map(t=>[t.id,t])),ops=[]
 const preview=new ConservationLedger(climate.ledger)
 const harvestOps=world.tiles.map(t=>{const h=harvests.get(t.id);return {kind:'recordHarvest',source:t.id,amount:h.amount,foodLots:climateHarvestLots(h.amount,h.fishing,t.foodClimate)}})
 preview.commit('harvest-market-preview',[...opening.operations,...migrationOps,...harvestOps])
 const stock=preview.snapshot(),food=new Map(stock.food),goods=new Map(stock.industrialInventory)
 const tracker=createFoodLotTracker(world,before)
 tracker.applyOperations([...climate.operations,...opening.operations,...migrationOps,...harvestOps]);tracker.snapshot(stock)
 const demand=new Map(world.tiles.map(t=>[t.id,count(Math.ceil(population.get(t.id)*dailyEnergy*360),'realized annual demand')]))
 const rows=opening.classifiedFoodRows,policy=world.prototypeRegionalPrices,scale=goodsScale(world),base=world.prototypeFoodCommerce.maxKcalPerGoods,unit=world.prototypeFoodCommerce.perWorkingAgeKcal*transportEffortScale(world)
 const remaining=new Map(),extra=new Map(),openingEffort=new Map()
 for(const t of world.tiles){
  const id=t.id,l=labor.get(id),effort=l.transportEffort??l.transportKcal
  openingEffort.set(id,effort)
  remaining.set(id,Math.max(0,Math.min(opening.harvestHandling.get(id)??0,(l.transport+l.remaining)*unit-effort)))
  const lots=tracker.lots('food',id)
  for(const [i,r] of rows.get(id).classes.entries()){
   r.openingQuote=r.quote;r.harvestStock=lots[i];r.harvestSold=0;r.harvestBought=0
   // Same quote law, but the supply is actual post-harvest stock, not a
   // forecast plus harvest. This is an indicative intra-year quotation.
   if(r.demand||lots[i])r.quote=regionalPriceAfter({prior:r.quote,demand:r.demand,supply:lots[i],inventorySignal:r.demand?1-lots[i]/r.demand:-1},policy)
  }
 }
 const finishAudit=opening.harvestAuditEdges?observeHarvestOpportunity(world,{opening,tiles,food,goods,tracker,demand,labor,openingEffort,stock,rows,unit}):null
 const exchanges=[]
 const surplus=id=>Math.max(0,food.get(id)-demand.get(id)),need=id=>Math.max(0,demand.get(id)-food.get(id))
 const candidates=opening.harvestEdges.flatMap(({a,b,capacity,details})=>[{a,b,capacity,details},{a:b,b:a,capacity,details}])
 // Process the strongest realized shortage first. Within each border buy
 // the cheapest affordable physical standard class; no repeat annual cap.
 candidates.sort((x,y)=>need(y.b)-need(x.b)||x.a.localeCompare(y.a)||x.b.localeCompare(y.b))
 for(const edge of candidates){
  const {a,b,capacity,details}=edge,weight=transportEffortWeight(world,tiles.get(a),tiles.get(b))
  let cap=Math.min(capacity,Math.floor(remaining.get(a)/weight),Math.floor(remaining.get(b)/weight))
  if(!cap||!surplus(a)||!need(b)||!goods.has('goods:'+a)||!stock.inTransit.has('barter:'+a))continue
  const from='goods:'+b,to='goods:'+a,transit='barter:'+a,ar=rows.get(a).classes,br=rows.get(b).classes
  const offers=[0,2,4].map(i=>({i,freight:informalTransportQuote(tiles.get(a),tiles.get(b),ar[i].quote,br[i].quote,world.prototypeFoodCommerce.distanceKmScale,world.prototypeInformalTrade.transportRate*weight/transportEffortScale(world))})).sort((x,y)=>ar[x.i].quote+x.freight-ar[y.i].quote-y.freight||x.i-y.i)
  for(const {i,freight} of offers){
   if(!cap||!need(b)||!surplus(a))break
   const p=pricedFoodSettlement({surplus:Math.min(surplus(a),tracker.lots('food',a)[i]),demand:need(b),capacity:cap,availableGoods:goods.get(from)??0,feeGoods:0,baseLot:base,sellerPrice:(ar[i].quote+freight)*scale,buyerPrice:br[i].quote*scale})
   if(!p.amount)continue
   const n=p.amount,lots=oneFoodLot(i,n),deal=[{kind:'dispatchFood',from:a,to:transit,amount:n,foodLots:lots},{kind:'deliverFood',from:transit,to:b,amount:n,foodLots:lots},{kind:'moveIndustrialStock',from,to,amount:p.goods}]
   ops.push(...deal);tracker.applyOperations(deal)
   food.set(a,food.get(a)-n);food.set(b,food.get(b)+n);goods.set(from,goods.get(from)-p.goods);goods.set(to,count(goods.get(to)+p.goods,'harvest seller goods'))
   for(const id of [a,b]){remaining.set(id,remaining.get(id)-n*weight);extra.set(id,count((extra.get(id)??0)+n*weight,'harvest transport effort'))}
   cap-=n
   ar[i].sold+=n;ar[i].harvestSold+=n;ar[i].sellerGoods+=p.goods;br[i].bought+=n;br[i].harvestBought+=n;br[i].buyerGoods+=p.goods
   exchanges.push({donor:a,recipient:b,food:n,goods:p.goods,foodClass:i,...details,informalTrade:true,informalFoodQuote:ar[i].quote,informalTransportQuote:freight,harvestTrade:true})
  }
  // Only one direction can have surplus; receipt cannot create an export
  // surplus because each purchase is capped by actual nutritional need.
 }
 if(ops.length)preview.commit('harvest-market-sales',ops)
 tracker.snapshot(preview.snapshot())
 for(const x of exchanges)for(const id of [x.donor,x.recipient])labor.get(id).transportKcal=count(labor.get(id).transportKcal+x.food,'harvest transport kcal')
 for(const [id,n] of extra){
  const l=labor.get(id),effort=openingEffort.get(id)+n,workers=Math.ceil(effort/unit),increment=workers-l.openingTransportWorkers
  if(increment<0||increment>l.remaining||workers>l.openingWorkers||workers>l.workforce)throw RangeError('harvest transport labor exceeded')
  l.transport+=increment;l.remaining-=increment;l.openingTransportWorkers=workers
  if(Object.hasOwn(l,'transportEffort'))l.transportEffort=effort
 }
 return {operations:ops,exchanges,food,...(finishAudit?{audit:finishAudit(exchanges,food)}:{})}
}
