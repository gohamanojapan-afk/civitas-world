// Observational only. A snapshot of reciprocal adjacent opportunities before
// post-harvest clearing. Each surplus->deficit direction counts once; a needy
// tile may appear on multiple borders. Unique tile statistics are separate.
// Overlapping blockers are not causal estimates or a hypothetical trade plan.
import {FOOD_ACCESS_REGIONS,nearestSurplusSteps} from './food-access-diagnostics.mjs'
import {transportEffortScale,transportEffortWeight} from './prototype-food-commerce.mjs'
import {informalTransportQuote} from './prototype-informal-commerce.mjs'
import {pricedFoodSettlement} from './prototype-regional-prices.mjs'
import {goodsScale} from './prototype-goods-units.mjs'

const fresh=()=>({tiles:0,deficitTiles:0,surplusTiles:0,deficitKcal:0n,surplusKcal:0n,deficitGoods:0n,deficitNoGoodsTiles:0,deficitNoGoodsKcal:0n,deficitNoAdjacentSurplusTiles:0,deficitNoAdjacentSurplusKcal:0n,deficitWithAdjacentSurplusTiles:0,deficitWithReadyBorderTiles:0,deficitWithReadyBorderKcal:0n,deficitByNearestSurplusHops:{},opportunities:0,readyBorders:0,firstBlock:{},overlappingBlockers:{},actualSales:0,actualKcal:0n,actualGoods:0n,actualBuyerTiles:0,remainingDeficitKcal:0n})
const add=(o,k,n)=>{o[k]+=typeof o[k]==='bigint'?BigInt(n):n}
const bump=(obj,k)=>{obj[k]=(obj[k]??0)+1}
const encode=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==='bigint'?v.toString():v]))
const order=['no-route','edge-capacity','handling-capacity','labor-capacity','no-payment-goods','missing-settlement-account','no-standard-stock','landed-quote-above-bid','no-executable-lot']
export function observeHarvestOpportunity(world,{opening,tiles,food,goods,tracker,demand,labor,openingEffort,stock,rows,unit}){
 const global=fresh(),regions=new Map(FOOD_ACCESS_REGIONS.map(r=>[r.referenceRegionId,{...r,data:fresh()}])),groups=id=>[global,regions.get(tiles.get(id).referenceRegionId??tiles.get(id).regionId)?.data].filter(Boolean)
 const surplus=id=>Math.max(0,food.get(id)-demand.get(id)),need=id=>Math.max(0,demand.get(id)-food.get(id)),funds=id=>goods.get('goods:'+id)??0
 const adjacent=new Set(),ready=new Set(),scale=goodsScale(world),base=world.prototypeFoodCommerce.maxKcalPerGoods
 const regionRoutes={},steps=nearestSurplusSteps(world.tiles,world.tiles.filter(t=>surplus(t.id)>0).map(t=>t.id))
 for(const t of world.tiles)for(const g of groups(t.id)){
  g.tiles++
  if(surplus(t.id)){g.surplusTiles++;add(g,'surplusKcal',surplus(t.id))}
  if(need(t.id)){const h=steps.get(t.id),bucket=h===undefined?'disconnected':h>=5?'5+':String(h);const r=g.deficitByNearestSurplusHops[bucket]??={tiles:0,kcal:'0'};r.tiles++;r.kcal=(BigInt(r.kcal)+BigInt(need(t.id))).toString();g.deficitTiles++;add(g,'deficitKcal',need(t.id));add(g,'deficitGoods',funds(t.id));if(!funds(t.id)){g.deficitNoGoodsTiles++;add(g,'deficitNoGoodsKcal',need(t.id))}}
 }
 for(const edge of opening.harvestAuditEdges){
  const {a,b}=edge
  const pair=surplus(a)&&need(b)?[a,b]:surplus(b)&&need(a)?[b,a]:null
  if(!pair)continue
  const [donor,buyer]=pair;adjacent.add(buyer)
  const weight=transportEffortWeight(world,tiles.get(donor),tiles.get(buyer))
  const handlingCap=Math.floor(Math.min(opening.harvestAuditHandling.get(a),opening.harvestAuditHandling.get(b))/weight)
  const laborCap=Math.floor(Math.min(...pair.map(id=>Math.max(0,(labor.get(id).transport+labor.get(id).remaining)*unit-openingEffort.get(id))))/weight)
  const cap=Math.min(edge.edgeRoom??0,handlingCap,laborCap),buyerFunds=funds(buyer)
  const available=tracker.lots('food',donor)
  const offers=[0,2,4].filter(i=>available[i]>0).map(i=>{
   const seller=rows.get(donor).classes[i].quote,bid=rows.get(buyer).classes[i].quote,freight=informalTransportQuote(tiles.get(donor),tiles.get(buyer),seller,bid,world.prototypeFoodCommerce.distanceKmScale,world.prototypeInformalTrade.transportRate*weight/transportEffortScale(world))
   return {i,sellerPrice:(seller+freight)*scale,buyerPrice:bid*scale}
  })
  const blockers=new Set()
  if(edge.reason)blockers.add('no-route')
  if(!edge.reason&&!edge.edgeRoom)blockers.add('edge-capacity')
  if(!handlingCap)blockers.add('handling-capacity')
  if(!laborCap)blockers.add('labor-capacity')
  if(!buyerFunds)blockers.add('no-payment-goods')
  if(!goods.has('goods:'+donor)||!stock.inTransit.has('barter:'+donor))blockers.add('missing-settlement-account')
  if(!offers.length)blockers.add('no-standard-stock')
  const quoteCompatible=offers.some(x=>x.sellerPrice<=x.buyerPrice)
  if(offers.length&&!quoteCompatible)blockers.add('landed-quote-above-bid')
  // The real integer settlement function, including payment granularity.
  const executable=cap>0&&buyerFunds>0&&offers.some(x=>pricedFoodSettlement({surplus:Math.min(surplus(donor),available[x.i]),demand:need(buyer),capacity:cap,availableGoods:buyerFunds,feeGoods:0,baseLot:base,sellerPrice:x.sellerPrice,buyerPrice:x.buyerPrice}).amount>0)
  if(cap>0&&buyerFunds>0&&offers.length&&quoteCompatible&&!executable)blockers.add('no-executable-lot')
  const viable=!edge.reason&&cap>0&&executable&&!blockers.has('missing-settlement-account')
  // Quote spread is a separate observation; actual rounded settlement wins.
  const first=viable?'ready':order.find(k=>blockers.has(k))??'no-executable-lot'
  if(viable)ready.add(buyer)
  for(const g of groups(buyer)){
   g.opportunities++;if(viable)g.readyBorders++
   bump(g.firstBlock,first)
   for(const b of blockers)bump(g.overlappingBlockers,b)
  }
  if(edge.reason)bump(regionRoutes,edge.reason)
 }
 for(const t of world.tiles)if(need(t.id))for(const g of groups(t.id)){
  if(adjacent.has(t.id))g.deficitWithAdjacentSurplusTiles++
  else{g.deficitNoAdjacentSurplusTiles++;add(g,'deficitNoAdjacentSurplusKcal',need(t.id))}
  if(ready.has(t.id)){g.deficitWithReadyBorderTiles++;add(g,'deficitWithReadyBorderKcal',need(t.id))}
 }
 const selection={adjacent:[...adjacent],deficit:world.tiles.filter(t=>need(t.id)>0).map(t=>t.id),surplus:world.tiles.filter(t=>surplus(t.id)>0).map(t=>t.id),deficitGoods:global.deficitGoods.toString()}
 return (exchanges,closingFood)=>{
  const buyers=new Set()
  for(const x of exchanges){buyers.add(x.recipient);for(const g of groups(x.recipient)){g.actualSales++;add(g,'actualKcal',x.food);add(g,'actualGoods',x.goods)}}
  for(const t of world.tiles)for(const g of groups(t.id)){if(buyers.has(t.id))g.actualBuyerTiles++;add(g,'remainingDeficitKcal',Math.max(0,demand.get(t.id)-closingFood.get(t.id)))}
  return {schema:'civitas-harvest-opportunity-v1',scope:'pre-clearing reciprocal adjacent surplus-to-deficit pairs; independent overlapping blockers; exact initial settlement feasibility, not guaranteed execution',goodsScale:scale,selection,routeReasons:regionRoutes,...encode(global),sampleRegions:[...regions.values()].filter(x=>x.data.tiles).map(({data,...r})=>({...r,...encode(data)}))}
 }
}
