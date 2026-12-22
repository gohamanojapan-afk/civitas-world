// Integrated 269: detached multi-edge merchant market. Existing annual
// harvestEdges supply legal/physical residual capacity; no new link is
// manufactured. Pricing derives from the existing corridor freight formula.
// The caller must publish settlement, edge and handling reservations together.
// No annual activation yet: remote evidence and journal accounting need wiring.
import {count,nonnegative} from '../engine/src/models/numeric.mjs'
import {commerceDistanceKm} from './prototype-food-commerce.mjs'
import {merchantFoodId,merchantClearingId} from './prototype-merchant-stock.mjs'
import {entrepreneurId} from './prototype-entrepreneur.mjs'
import {merchantSettlementOperations} from './prototype-merchant-settlement.mjs'
import {prepareClassifiedMerchantSettlement} from './prototype-merchant-classified-settlement.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
const pair=(a,b)=>JSON.stringify([a,b].sort())
const cmp=(a,b)=>a.cost-b.cost||a.id.localeCompare(b.id)
class Heap{
 a=[]
 push(x){const a=this.a;let i=a.length;a.push(x);while(i){const p=(i-1)>>1;if(cmp(a[p],x)<=0)break;a[i]=a[p];i=p}a[i]=x}
 pop(){const a=this.a,r=a[0],x=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&cmp(a[j+1],a[j])<0)j++;if(cmp(a[j],x)>=0)break;a[i]=a[j];i=j}a[i]=x}return r}
}
export function merchantResidualEdges(world,harvestEdges,quotes){
 const by=new Map(world.tiles.map(t=>[t.id,t])),p=world.prototypeCorridorTrade,scale=world.prototypeFoodCommerce?.distanceKmScale
 if(!p||!Number.isFinite(scale)||scale<=0)throw RangeError('merchant route freight configuration')
 return harvestEdges.map(e=>{
  const a=by.get(e.a),b=by.get(e.b)
  if(!a||!b||a.id===b.id)throw RangeError('merchant route endpoints')
  const km=commerceDistanceKm(a,b)
  // Same terrain/condition/distance ingredients as corridorFreightQuotes;
  // each actual edge charges once, to the departure community.
  const rate=t=>nonnegative(p.freightRate*(1+km/scale)*quotes.get(t.id).foodQuote*(t.corridorTerrainDifficulty??1)/(.5+(t.infrastructureCondition??.5)),'merchant edge freight')
  return {a:e.a,b:e.b,capacity:count(e.capacity,'route residual'),aQuote:rate(a),bQuote:rate(b)}
 })
}
function buildGraph(edges){
 const graph=new Map(),seen=new Set()
 for(const e of edges){
  const key=pair(e.a,e.b)
  if(e.a===e.b||seen.has(key))throw RangeError('duplicate merchant edge')
  seen.add(key);count(e.capacity,'edge capacity');nonnegative(e.aQuote,'edge quote');nonnegative(e.bQuote,'edge quote')
  if(!e.capacity)continue
  for(const [from,to,quote] of [[e.a,e.b,e.aQuote],[e.b,e.a,e.bQuote]]){
   if(!graph.has(from))graph.set(from,[])
   graph.get(from).push({from,to,quote,capacity:e.capacity,key})
  }
 }
 for(const list of graph.values())list.sort((a,b)=>a.to.localeCompare(b.to))
 return graph
}
// Cheapest paths at a minimum viable volume. Nonnegative freight and an
// economic upper bound prune the queue; no distance or hop cutoff. Transit
// handlers need room for unloading AND reloading. Three volume bands are
// a provisional efficient heuristic, not exhaustive multimodal optimization.
function paths(graph,origin,handling,minimum,maxFreight){
 const heap=new Heap(),dist=new Map([[origin,0]]),previous=new Map(),done=new Set()
 heap.push({id:origin,cost:0})
 while(heap.a.length){
  const {id,cost}=heap.pop()
  if(done.has(id)||cost!==dist.get(id))continue
  done.add(id)
  if((handling.get(id)??0)<minimum*(id===origin?1:2))continue
  for(const e of graph.get(id)??[]){
   if(done.has(e.to)||e.capacity<minimum||(handling.get(e.to)??0)<minimum)continue
   const next=cost+e.quote
   if(next>=maxFreight||next>=(dist.get(e.to)??Infinity))continue
   dist.set(e.to,next);previous.set(e.to,e);heap.push({id:e.to,cost:next})
  }
 }
 return {dist,previous}
}
function saleForPath(path,origin,inventory,basis,market,handling,scale,baseLot){
 const last=path.at(-1).to
 let q=Math.min(inventory,market.demand,Math.floor(market.buyerCash*baseLot/(market.quote*scale)),handling.get(origin)??0,handling.get(last)??0)
 for(let i=0;i<path.length;i++){
  q=Math.min(q,path[i].capacity)
  if(i)q=Math.min(q,Math.floor((handling.get(path[i].from)??0)/2))
 }
 if(!q)return null
 const paid=count(Math.floor(q*market.quote*scale/baseLot),'remote buyer payment')
 const freight=path.map(e=>({tileId:e.from,goods:count(Math.ceil(q*e.quote*scale/baseLot),'remote freight')}))
 const freightCost=count(freight.reduce((n,f)=>n+f.goods,0),'remote freight cost')
 const merchantRevenue=paid-freightCost,costOfSales=Number((BigInt(basis)*BigInt(q)+BigInt(inventory)-1n)/BigInt(inventory))
 if(merchantRevenue<=costOfSales||paid>market.buyerCash)return null
 return {origin,buyer:last,path:[origin,...path.map(e=>e.to)],quantity:q,buyerPayment:paid,freight,freightCost,merchantRevenue,estimatedCostOfSales:costOfSales,expectedProfit:merchantRevenue-costOfSales}
}
export function planMerchantRemoteSale({origin,inventory,basis,markets,edges,handling,scale,baseLot}){
 count(inventory,'merchant inventory');count(scale,'goods scale');count(baseLot,'base lot')
 if(!scale||!baseLot)throw RangeError('merchant units')
 if(basis===null||!inventory)return null // unknown historical cost: no fabricated profit
 count(basis,'inventory basis')
 for(const h of handling.values())count(h,'residual handling')
 const buyers=new Map()
 for(const [id,m] of markets){count(m.demand,'buyer demand');count(m.buyerCash,'buyer cash');if(!Number.isFinite(m.quote)||m.quote<=0)throw RangeError('buyer quote');if(id!==origin&&m.demand&&m.buyerCash)buyers.set(id,m)}
 const costPerLot=basis/inventory*baseLot/scale
 const maxFreight=[...buyers.values()].reduce((n,m)=>Math.max(n,m.quote-costPerLot),0)
 if(maxFreight<=0)return null
 const graph=buildGraph(edges),ceiling=Math.min(inventory,handling.get(origin)??0)
 if(!ceiling)return null
 let best=null
 for(const minimum of new Set([1,Math.max(1,Math.floor(ceiling/4)),ceiling])){
  const {dist,previous}=paths(graph,origin,handling,minimum,maxFreight)
  for(const [id,freightQuote] of dist){
   const m=buyers.get(id)
   if(!m||freightQuote+costPerLot>=m.quote)continue
   const path=[];for(let last=id;last!==origin;){const e=previous.get(last);if(!e)throw Error('broken merchant route');path.push(e);last=e.from}
   const candidate=saleForPath(path.reverse(),origin,inventory,basis,m,handling,scale,baseLot)
   if(candidate&&(!best||candidate.expectedProfit>best.expectedProfit||candidate.expectedProfit===best.expectedProfit&&JSON.stringify(candidate.path)<JSON.stringify(best.path)))best=candidate
  }
 }
 return best
}
// Compute from real stock and cash; use the same typed grain/atomic ledger
// adapter as local sales. Freight is paid by the buyer out of the same bid;
// merchant receives the net proceeds. No travel-time or spoilage forecast yet.
export function prepareMerchantRemoteSale(world,checkpoint,{origin,basis,markets,edges,handling}){
 const state=checkpoint.state,inventory=state.food.get(merchantFoodId(origin))
 if(!Number.isSafeInteger(inventory)||state.inTransit.get(merchantClearingId(origin))!==0)throw RangeError('merchant remote accounts')
 const funded=new Map([...markets].map(([id,m])=>[id,{...m,buyerCash:Math.min(m.buyerCash,state.industrialInventory.get('goods:'+id)??0)}]))
 const sale=planMerchantRemoteSale({origin,inventory,basis,markets:funded,edges,handling,scale:goodsScale(world),baseLot:world.prototypeFoodCommerce.maxKcalPerGoods})
 if(!sale)return {sale:null,operations:[],ledgerCheckpoint:checkpoint,classification:world.prototypeFoodClassification,edges,handling,markets}
 const operations=merchantSettlementOperations({fromFood:merchantFoodId(origin),toFood:sale.buyer,clearing:merchantClearingId(origin),payer:'goods:'+sale.buyer,payee:entrepreneurId(origin),quantity:sale.quantity,payment:sale.merchantRevenue})
 for(const f of sale.freight)if(f.goods)operations.push({kind:'moveIndustrialStock',from:'goods:'+sale.buyer,to:'goods:'+f.tileId,amount:f.goods})
 const out=prepareClassifiedMerchantSettlement(world,checkpoint,'merchant-remote:'+world.year+':'+origin+':'+sale.buyer,operations)
 const used=new Set(sale.path.slice(1).map((id,i)=>pair(sale.path[i],id))),nextEdges=edges.map(e=>used.has(pair(e.a,e.b))?{...e,capacity:e.capacity-sale.quantity}:{...e})
 const nextHandling=new Map(handling)
 sale.path.forEach((id,i)=>nextHandling.set(id,nextHandling.get(id)-sale.quantity*(i===0||i===sale.path.length-1?1:2)))
 const nextMarkets=new Map(markets),m=markets.get(sale.buyer)
 nextMarkets.set(sale.buyer,{...m,demand:m.demand-sale.quantity,buyerCash:m.buyerCash-sale.buyerPayment})
 return {sale,...out,edges:nextEdges,handling:nextHandling,markets:nextMarkets}
}
