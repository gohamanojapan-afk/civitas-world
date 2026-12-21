// Provisional primitive commerce: no grant of rights, new goods, credit or
// free food. Previous *committed* harvest is only a forecast, never inventory.
// Existing reserve rules and actual atomic settlement remain authoritative.
import {count,fraction,nonnegative} from '../engine/src/models/numeric.mjs'
export function foodCommerceForecast(tile,population,year,share){
 count(population,'population');fraction(share,'forecast share')
 const e=tile.annualFoodEvidence
 if(!e||e.year!==year||!Number.isSafeInteger(e.harvest)||e.harvest<0||!Number.isSafeInteger(e.openingPopulation)||e.openingPopulation<=0||!population)return 0
 return count(Math.floor(e.harvest*share*Math.min(1,population/e.openingPopulation)),'forecast harvest')
}
export function foodCommerceNeed(buffer,stock,forecast){
 return Math.max(0,count(buffer,'food buffer')-count(stock,'food stock')-count(forecast,'forecast'))
}
export function foodGoodsSettlement(surplus,demand,capacity,availableGoods,maxKcalPerGoods){
 for(const [n,k] of [[surplus,'surplus'],[demand,'demand'],[capacity,'capacity'],[availableGoods,'goods available'],[maxKcalPerGoods,'food lot']])count(n,k)
 if(!maxKcalPerGoods)throw new RangeError('positive food lot required')
 const maxPay=availableGoods>Number.MAX_SAFE_INTEGER/maxKcalPerGoods?Number.MAX_SAFE_INTEGER:availableGoods*maxKcalPerGoods
 const amount=Math.min(surplus,demand,capacity,maxPay)
 return {amount,goods:amount?Math.ceil(amount/maxKcalPerGoods):0}
}
export function buildHandlingBudgets(world,perWorkingAgeKcal){
 count(perWorkingAgeKcal,'working-age handling allowance')
 const result=new Map(world.tiles.map(t=>[t.id,0]))
 for(const g of world.entities.populationGroups??[]){
  if(!result.has(g.tileId)||!Array.isArray(g.cohorts)||g.cohorts.length<76)throw new RangeError('invalid trade labor cohort')
  let n=0;for(let i=15;i<65;i++)n+=count(g.cohorts[i],'working-age resident')
  result.set(g.tileId,count(result.get(g.tileId)+n*perWorkingAgeKcal,'tile handling capacity'))
 }
 return result
}
export function commerceDistanceKm(a,b){
 if(![a.lat,a.lon,b.lat,b.lon].every(Number.isFinite))throw new RangeError('trade requires permanent geographic coordinates')
 const r=Math.PI/180,dlat=(b.lat-a.lat)*r,dlon=(b.lon-a.lon)*r,v=Math.sin(dlat/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dlon/2)**2
 return 6371*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,v))))
}
// Each tile has a single annual handling budget, not one budget per border.
// Longer routes consume the budget on each incident leg, including twice at
// a transit tile. Explicit local physical routes remain a further hard cap.
// A shared river contact is a provisional navigable corridor, not proof of
// historic navigability. Integer effort units keep route and labor accounting exact.
export function transportEffortWeight(world,a,b){
 if(!world.prototypePublicFinance)return 1
 return a.transportRiverIds?.some(id=>b.transportRiverIds?.includes(id))?1:10
}
export const transportEffortScale=world=>world.prototypePublicFinance?10:1
export function createCommerceHandling(world,settings){
 const unit=transportEffortScale(world),budgets=buildHandlingBudgets(world,settings.perWorkingAgeKcal*unit),used=new Map(),tiles=new Map(world.tiles.map(t=>[t.id,t]))
 const weight=(a,b)=>transportEffortWeight(world,tiles.get(a),tiles.get(b))
 const scale=nonnegative(settings.distanceKmScale,'distance scale');if(!scale)throw new RangeError('positive distance scale')
 const remaining=id=>Math.max(0,(budgets.get(id)??0)-(used.get(id)??0))
 const edgeBase=(a,b,physicalLimit)=>Math.min(physicalLimit,Math.floor(Math.min(budgets.get(a.id)??0,budgets.get(b.id)??0)/(weight(a.id,b.id)*(1+commerceDistanceKm(a,b)/scale))))
 const routeLimit=route=>{const occurrences=new Map();for(let i=1;i<route.length;i++)for(const id of [route[i-1],route[i]])occurrences.set(id,(occurrences.get(id)??0)+weight(route[i-1],route[i]))
  return Math.min(...[...occurrences].map(([id,n])=>Math.floor(remaining(id)/n)))
 }
 const spend=(route,amount)=>{count(amount,'shipment');if(route.length<2||amount>routeLimit(route))throw new RangeError('handling budget exceeded')
  for(let i=1;i<route.length;i++)for(const id of [route[i-1],route[i]])used.set(id,(used.get(id)??0)+amount*weight(route[i-1],route[i]))
 }
 return {budgets,used,remaining,edgeBase,routeLimit,spend}
}
