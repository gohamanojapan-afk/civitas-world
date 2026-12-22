// Shadow observation only: replay the exact opening trades (including local
// merchant sales), then ask whether known-cost owned stock could be sold on
// residual admitted routes. It never changes the real annual state, demand,
// harvest or demography. In-season delivery can therefore be an opportunity,
// not a demonstrated reduction of realized annual hunger.
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {advanceFoodClassification} from './prototype-food-classification.mjs'
import {createRegionalPriceQuotes} from './prototype-regional-prices.mjs'
import {merchantInventoryAccounting} from './prototype-merchant-inventory-accounting.mjs'
import {merchantResidualEdges,prepareMerchantRemoteSale} from './prototype-merchant-remote-market.mjs'
import {merchantFoodId} from './prototype-merchant-stock.mjs'
const sum=xs=>xs.reduce((a,b)=>a+b,0)
export function observeMerchantRemoteOpening(world,before,climate,opening,migration,labor,localRows,dailyEnergy){
 const preview=new ConservationLedger(climate.ledger),prior=[...opening.operations,...(migration?.operations??[])]
 if(prior.length)preview.commit('shadow-opening',prior)
 let cp=preview.checkpoint()
 let shadowWorld={...world,prototypeFoodClassification:advanceFoodClassification(world,before,[...climate.operations,...prior],cp.state)}
 const quotes=createRegionalPriceQuotes(world,cp.state,dailyEnergy),rate=world.prototypeFoodCommerce.perWorkingAgeKcal
 let markets=new Map(world.tiles.map(t=>{const id=t.id,q=quotes.get(id);return [id,{demand:Math.max(0,q.demand-cp.state.food.get(id)-q.forecast),buyerCash:cp.state.industrialInventory.get('goods:'+id),quote:opening.priceQuotes.get(id).foodQuote}]}))
 let edges=merchantResidualEdges(world,opening.harvestEdges,opening.priceQuotes)
 let handling=new Map(world.tiles.map(t=>[t.id,Math.min(labor.get(t.id).remaining*rate,opening.harvestHandling.get(t.id)??0)]))
 // Diagnose the supply-side and funding barriers even if no enterprise
 // owns grain. Resident surplus is observational only; never offered by
 // this merchant planner. Reachability is just a positive-room graph test.
 const surplus=new Map(world.tiles.map(t=>[t.id,Math.max(0,cp.state.food.get(t.id)-quotes.get(t.id).demand)]))
 const adjacent=new Map(world.tiles.map(t=>[t.id,[]]))
 for(const e of edges)if(e.capacity>0&&(handling.get(e.a)??0)>0&&(handling.get(e.b)??0)>0){adjacent.get(e.a).push(e.b);adjacent.get(e.b).push(e.a)}
 const queue=[...surplus].filter(([id,q])=>q>0&&(handling.get(id)??0)>0).map(([id])=>id),reachable=new Set(queue)
 for(let i=0;i<queue.length;i++)for(const id of adjacent.get(queue[i]))if(!reachable.has(id)){reachable.add(id);queue.push(id)}
 const geography={}
 for(const [label,tiles] of [['all',world.tiles],['Nile',world.tiles.filter(t=>t.referenceRegionId==='region:873')],['Sahara',world.tiles.filter(t=>t.referenceRegionId==='region:3086')]]){
  const ids=tiles.map(t=>t.id),deficits=ids.filter(id=>markets.get(id).demand>0)
  geography[label]={openingResidentSurplus:sum(ids.map(id=>surplus.get(id))),forecastDeficit:sum(deficits.map(id=>markets.get(id).demand)),deficitTiles:deficits.length,fundedDeficitTiles:deficits.filter(id=>markets.get(id).buyerCash>0).length,fundedDeficitKcal:sum(deficits.map(id=>{const m=markets.get(id);return Math.min(m.demand,Math.floor(m.buyerCash*world.prototypeFoodCommerce.maxKcalPerGoods/(m.quote*(world.prototypeGoodsScale??1))))})),positiveRoomToResidentSurplus:deficits.filter(id=>reachable.has(id)).length}
 }
 const origins=world.tiles.filter(t=>cp.state.food.get(merchantFoodId(t.id))>0),sales=[]
 const metrics={year:world.year+1,ownedOrigins:origins.length,ownedKcal:sum(origins.map(t=>cp.state.food.get(merchantFoodId(t.id)))),knownCostOrigins:0,eligibleEdges:edges.length,deficitTiles:[...markets.values()].filter(m=>m.demand>0).length,fundedDeficitTiles:[...markets.values()].filter(m=>m.demand>0&&m.buyerCash>0).length}
 for(const t of origins){
  const local=localRows.get(t.id),basis=t.merchantInventoryAccounting?.closingCost
  if(basis==null||!local)continue
  const book=merchantInventoryAccounting({openingQuantity:local.opening,openingCost:basis,spoilageQuantity:local.spoilage,soldQuantity:local.quantity,saleRevenue:local.payment,purchasedQuantity:0,purchaseCost:0})
  metrics.knownCostOrigins++
  const next=prepareMerchantRemoteSale(shadowWorld,cp,{origin:t.id,basis:book.closingCost,markets,edges,handling})
  if(!next.sale)continue
  sales.push(next.sale);cp=next.ledgerCheckpoint;edges=next.edges;handling=next.handling;markets=next.markets
  shadowWorld={...shadowWorld,prototypeFoodClassification:next.classification}
 }
 return {...metrics,geography,sales,possibleDeliveryKcal:sum(sales.map(s=>s.quantity)),possibleProfit:sum(sales.map(s=>s.expectedProfit))}
}
