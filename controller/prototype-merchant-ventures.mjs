// Integrated 244: food-funded productive concessions. A resident-backed
// merchant of a surplus region acquires time-limited rights to one production
// slot elsewhere, in return for actual grain investment and annual grain wages.
// No claim to land sovereignty or separate historical legal title. The grain
// contribution is actual household equity; the product is its in-kind return.
// Existing food/transport ledger and commodity suitability remain authoritative.
import {count} from '../engine/src/models/numeric.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {commodityQuote,tradeProducts,productStockId} from './prototype-commodity-market.mjs'
import {workingPopulation,takeLocalLabor} from './prototype-household-economy.mjs'
import {transportEffortWeight,transportEffortScale} from './prototype-food-commerce.mjs'
import {goodsScale} from './prototype-goods-units.mjs'

export const ventureStockId=(id,p)=>'venture-product:'+p+':'+id
export const ventureInventoryEntries=ids=>ids.flatMap(id=>Object.keys(tradeProducts).map(p=>[ventureStockId(id,p),0]))
const pair=(a,b)=>JSON.stringify([a,b].sort())
const siteKey=(id,p)=>JSON.stringify([id,p])
const products=Object.keys(tradeProducts)
const policy={term:10,maxHops:4,openingFeeShare:.25,freightWageShare:.1,cargoEquivalentPerLot:20000}
export const merchantVentureSettings=()=>({...policy})
// Allocate paid production workers before ordinary farm/industry work. The
// food and return cargo shipments already consume the same handling effort.
export function reserveVentureWorkers(labor,plan){
 if(!plan)return
 for(const d of plan.deliveries){
  const row=labor.get(d.siteId)
  takeLocalLabor(row,'commodityProduction',d.workers)
  row.ventureProduction=(row.ventureProduction??0)+d.workers
 }
}
export function planMerchantVentures(world,ledger,ctx){
 if(!world.prototypeMerchantVentures)return null
 const {food,operations,handling,remainingCapacity,usedCapacity,informalGate,reserveFor,predictedNeed,priceQuotes,dailyEnergy,groups}=ctx
 const p=world.prototypeMerchantVentures,year=world.year+1,tiles=new Map(world.tiles.map(t=>[t.id,t])),scale=goodsScale(world),base=world.prototypeFoodCommerce.maxKcalPerGoods
 const unit=world.prototypeFoodCommerce.perWorkingAgeKcal*transportEffortScale(world),workers=workingPopulation(groups),allocated=new Map(),deliveries=[],carrierShipments=[],diagnostics={}
 const hit=k=>diagnostics[k]=(diagnostics[k]??0)+1
 const rights=structuredClone(world.merchantVentures??[]),occupied=new Set(),demand=new Map()
 for(const t of world.tiles)for(const product of products){
  const stock=ledger.industrialInventory.get(productStockId(t.id,product)),required=Math.floor(ledger.population.get(t.id)/world.prototypeCommodityMarket.peoplePerLot)
  demand.set(siteKey(t.id,product),Math.max(0,required-stock))
 }
 const surplus=t=>Math.max(0,food.get(t.id)-reserveFor(t))
 const pathsTo=owner=>{
  const seen=new Set([owner.id]),q=[[owner.id]]
  for(let i=0;i<q.length;i++){
   const path=q[i];if(path.length>p.maxHops)continue
   const a=tiles.get(path.at(-1))
   for(const id of [...a.neighbors].sort()){
    const b=tiles.get(id);if(!b||seen.has(id)||informalGate(a,b).reason)continue
    seen.add(id);q.push([...path,id])
   }
  }
  return q.slice(1)
 }
 const routeAllowed=path=>path.length>=2&&path.length<=p.maxHops+1&&path.slice(1).every((id,i)=>!informalGate(tiles.get(path[i]),tiles.get(id)).reason)
 const cargoEffort=(path,amount)=>{
  const m=new Map()
  for(let i=1;i<path.length;i++)for(const id of [path[i-1],path[i]])m.set(id,(m.get(id)??0)+amount*transportEffortWeight(world,tiles.get(path[i-1]),tiles.get(path[i])))
  return m
 }
 const wage=Math.ceil(dailyEnergy*360) // full food-equivalent annual wage per production worker
 function attempt(right,path,initial){
  const owner=tiles.get(right.ownerTileId),site=tiles.get(right.siteTileId),product=right.product
  if(!routeAllowed(path)){hit('route');return false}
  const q=right.quantity
  if(!q||demand.get(siteKey(owner.id,product))<q){hit('demand');return false}
  if(Math.floor(site.tradeProductSuitability[product]*world.prototypeCommodityMarket.lotsPerWorker)<q){hit('yield');return false}
  if(initial&&!predictedNeed(site,reserveFor(site))){hit('site-food-secure');return false}
  const fee=initial?Math.ceil(wage*p.openingFeeShare):0,grain=wage+fee,cargoEquivalent=q*p.cargoEquivalentPerLot
  // Grain compensation for every receiving leg, scaled by land/river work.
  // Relay payments stop at that relay; they do not go on to the worksite.
  const carrierReceipts=path.slice(1).map((id,i)=>({donor:owner.id,recipient:id,routeTileIds:path.slice(0,i+2),food:Math.ceil(wage*p.freightWageShare*transportEffortWeight(world,tiles.get(path[i]),tiles.get(id))/transportEffortScale(world))}))
  const freightKcal=carrierReceipts.reduce((n,c)=>n+c.food,0),totalGrain=grain+freightKcal
  const loads=[{route:path,amount:grain+cargoEquivalent},...carrierReceipts.map(c=>({route:c.routeTileIds,amount:c.food}))]
  const effort=new Map(),edgeUse=new Map()
  for(const {route,amount} of loads){
   for(const [id,n] of cargoEffort(route,amount))effort.set(id,(effort.get(id)??0)+n)
   for(let i=1;i<route.length;i++){const key=pair(route[i-1],route[i]);edgeUse.set(key,(edgeUse.get(key)??0)+amount)}
  }
  if(surplus(owner)<totalGrain){hit('food-stock');return false}
  const buyerDemand=Math.floor(ledger.population.get(owner.id)/world.prototypeCommodityMarket.peoplePerLot),quote=commodityQuote(product,owner.tradeProductSuitability[product],ledger.industrialInventory.get(productStockId(owner.id,product)),buyerDemand,owner.tradeProductEvidence?.products[product])
  // Compare the real food investment and an explicit round-trip effort cost
  // with local product value. A new right must pay for acquisition this year.
  const cost=Math.ceil(totalGrain*priceQuotes.get(owner.id).foodQuote*scale/base)
  if(quote*q<cost){hit('margin');return false}
  if([...effort].some(([id,n])=>n>handling.remaining(id))||path.slice(1).some((id,i)=>edgeUse.get(pair(path[i],id))>remainingCapacity(tiles.get(path[i]),tiles.get(id)))){hit('capacity');return false}
  for(const [id,n] of effort){
   // Post-migration people must be sufficient for both total shipping work
   // and the contracted production slot. No double use of annual workers.
   const required=Math.ceil(((handling.used.get(id)??0)+n)/unit)+(allocated.get(id)??0)+(id===site.id?1:0)
   if(required>(workers.get(id)??0)){hit('labor');return false}
  }
  const transit='barter:'+owner.id
  if(!ledger.inTransit.has(transit))throw Error('missing venture transit account')
  for(const c of [{recipient:site.id,food:grain},...carrierReceipts]){
   operations.push({kind:'dispatchFood',from:owner.id,to:transit,amount:c.food},{kind:'deliverFood',from:transit,to:c.recipient,amount:c.food})
   food.set(owner.id,food.get(owner.id)-c.food);food.set(c.recipient,food.get(c.recipient)+c.food)
  }
  for(const {route,amount} of loads)handling.spend(route,amount)
  for(const [key,amount] of edgeUse)usedCapacity.set(key,(usedCapacity.get(key)??0)+amount)
  carrierShipments.push(...carrierReceipts.map(c=>({...c,ventureId:right.id})))
  allocated.set(site.id,(allocated.get(site.id)??0)+1)
  demand.set(siteKey(owner.id,product),demand.get(siteKey(owner.id,product))-q)
  right.lastDeliveryYear=year;right.lifetimeQuantity+=q;right.lifetimeWageKcal+=wage
  deliveries.push({ventureId:right.id,ownerTileId:owner.id,siteId:site.id,product,quantity:q,workers:1,wageKcal:wage,acquisitionKcal:fee,routeTileIds:path,donor:owner.id,recipient:site.id,food:grain,freightKcal,carrierReceipts,cargoEquivalentKcal:cargoEquivalent,valuation:quote*q,estimatedCost:cost})
  hit('funded');return true
 }
 for(const right of rights){
  if(year>right.endYear){right.status='expired';continue}
  occupied.add(siteKey(right.siteTileId,right.product))
  const path=right.routeTileIds
  attempt(right,path,false)
  right.status=year===right.endYear?'expired':'active'
 }
 for(const owner of world.tiles){
  if(surplus(owner)<wage){hit('owner-no-surplus');continue}
  const wanted=products.filter(k=>demand.get(siteKey(owner.id,k))>0)
  if(!wanted.length){hit('owner-no-demand');continue}
  const paths=pathsTo(owner)
  if(!paths.length){hit('owner-no-route');continue}
  for(const product of wanted){
   if(!demand.get(siteKey(owner.id,product)))continue
   const ranked=paths.map(path=>({path,site:tiles.get(path.at(-1))})).filter(x=>!occupied.has(siteKey(x.site.id,product))).sort((a,b)=>b.site.tradeProductSuitability[product]-a.site.tradeProductSuitability[product]||a.path.length-b.path.length||a.site.id.localeCompare(b.site.id))
   for(const {path,site} of ranked){
    // Only a genuine comparative productive advantage may form a right.
    const rate=Math.floor(site.tradeProductSuitability[product]*world.prototypeCommodityMarket.lotsPerWorker),homeRate=Math.floor(owner.tradeProductSuitability[product]*world.prototypeCommodityMarket.lotsPerWorker)
    if(!rate||rate<=homeRate){hit('comparative-yield');continue}
    const quantity=Math.min(rate,demand.get(siteKey(owner.id,product)))
    const right={id:'venture:'+JSON.stringify([year,owner.id,site.id,product]),ownerId:'merchant:'+owner.id,ownerTileId:owner.id,siteTileId:site.id,product,quantity,routeTileIds:path,formedYear:year,endYear:year+p.term-1,status:'active',acquisitionKcal:Math.ceil(wage*p.openingFeeShare),lifetimeQuantity:0,lifetimeWageKcal:0,lastDeliveryYear:null}
    if(attempt(right,path,true)){rights.push(right);occupied.add(siteKey(site.id,product));break}
   }
  }
 }
 return {rights,deliveries,carrierShipments,diagnostics}
}
// Actual paid workers generate controlled output in a dedicated merchant
// clearing stock at the concession, which is then delivered in kind to the
// equity-contributing household market. Never book expected future output.
export function planVentureOutput(world,snapshot,plan){
 if(!plan)return {operations:[],next:snapshot}
 const operations=[]
 for(const d of plan.deliveries){
  const source=ventureStockId(d.siteId,d.product)
  if(snapshot.industrialInventory.get(source)!==0)throw Error('uncleared venture output')
  operations.push({kind:'industrialStockFlow',source,produced:d.quantity,consumed:0,discarded:0},{kind:'moveIndustrialStock',from:source,to:productStockId(d.ownerTileId,d.product),amount:d.quantity})
 }
 const ledger=new ConservationLedger(snapshot)
 if(operations.length)ledger.commit('venture-output:'+world.year,operations)
 return {operations,next:ledger.snapshot()}
}
export function applyMerchantVentures(world,plan){
 if(!plan)return
 world.merchantVentures=plan.rights;world.merchantVentureDeliveries=plan.deliveries;world.merchantCarrierShipments=plan.carrierShipments;world.merchantVentureDiagnostics=plan.diagnostics
}
export function validateMerchantVentures(world,snapshot){
 if(!world.prototypeMerchantVentures)return
 for(const k of Object.keys(policy))if(world.prototypeMerchantVentures[k]!==policy[k])throw Error('invalid venture policy')
 const by=new Map(world.tiles.map(t=>[t.id,t])),rights=new Map(),sites=new Set(),worked=new Map()
 for(const t of world.tiles)for(const p of products)if(snapshot.industrialInventory.get(ventureStockId(t.id,p))!==0)throw Error('uncleared merchant venture stock')
 for(const r of world.merchantVentures??[]){
  if(rights.has(r.id)||!by.has(r.ownerTileId)||!by.has(r.siteTileId)||r.ownerTileId===r.siteTileId||r.ownerId!=='merchant:'+r.ownerTileId||!products.includes(r.product)||!count(r.quantity,'venture quantity')||!count(r.formedYear,'venture year')||r.formedYear>world.year||r.endYear!==r.formedYear+policy.term-1||r.status!==(world.year>=r.endYear?'expired':'active')||!count(r.acquisitionKcal,'venture acquisition')||!count(r.lifetimeQuantity,'venture lifetime quantity')||!count(r.lifetimeWageKcal,'venture lifetime wages')||r.lifetimeQuantity%r.quantity||r.lifetimeQuantity>policy.term*r.quantity||r.lastDeliveryYear<r.formedYear||r.lastDeliveryYear>Math.min(world.year,r.endYear)||!Array.isArray(r.routeTileIds)||r.routeTileIds[0]!==r.ownerTileId||r.routeTileIds.at(-1)!==r.siteTileId||r.routeTileIds.length>policy.maxHops+1||new Set(r.routeTileIds).size!==r.routeTileIds.length||r.routeTileIds.some((id,i)=>!by.has(id)||i>0&&!by.get(id).neighbors.includes(r.routeTileIds[i-1])))throw Error('invalid merchant venture right')
  if(r.status==='active'){const key=siteKey(r.siteTileId,r.product);if(sites.has(key))throw Error('duplicate venture right');sites.add(key)}
  rights.set(r.id,r)
 }
 const seen=new Set(),receipts=[]
 for(const d of world.merchantVentureDeliveries??[]){
  const r=rights.get(d.ventureId)
  if(!r||seen.has(r.id)||r.lastDeliveryYear!==world.year||d.ownerTileId!==r.ownerTileId||d.siteId!==r.siteTileId||d.donor!==r.ownerTileId||d.recipient!==r.siteTileId||d.product!==r.product||d.quantity!==r.quantity||d.workers!==1||d.quantity>Math.floor(by.get(d.siteId).tradeProductSuitability[d.product]*world.prototypeCommodityMarket.lotsPerWorker)||!count(d.wageKcal,'venture wage')||d.acquisitionKcal!==(world.year===r.formedYear?r.acquisitionKcal:0)||d.food!==d.wageKcal+d.acquisitionKcal||d.cargoEquivalentKcal!==d.quantity*policy.cargoEquivalentPerLot||JSON.stringify(d.routeTileIds)!==JSON.stringify(r.routeTileIds)||d.valuation<d.estimatedCost)throw Error('invalid venture delivery')
  if(!Array.isArray(d.carrierReceipts)||d.carrierReceipts.length!==d.routeTileIds.length-1||d.carrierReceipts.some((c,i)=>c.donor!==d.ownerTileId||c.recipient!==d.routeTileIds[i+1]||JSON.stringify(c.routeTileIds)!==JSON.stringify(d.routeTileIds.slice(0,i+2))||c.food!==Math.ceil(d.wageKcal*policy.freightWageShare*transportEffortWeight(world,by.get(d.routeTileIds[i]),by.get(c.recipient))/transportEffortScale(world)))||d.freightKcal!==d.carrierReceipts.reduce((n,c)=>n+c.food,0))throw Error('invalid venture freight wage')
  receipts.push(...d.carrierReceipts.map(c=>({...c,ventureId:r.id})))
  seen.add(r.id);worked.set(d.siteId,(worked.get(d.siteId)??0)+1)
 }
 if(JSON.stringify(world.merchantCarrierShipments??[])!==JSON.stringify(receipts))throw Error('merchant freight journal mismatch')
 for(const r of rights.values())if(r.lastDeliveryYear===world.year&&!seen.has(r.id))throw Error('missing venture delivery')
 for(const t of world.tiles)if((t.localEconomyEvidence?.ventureProduction??0)!==(worked.get(t.id)??0))throw Error('venture labor mismatch')
}
