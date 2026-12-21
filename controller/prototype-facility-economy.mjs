// Integrated 254: expandable real productive capacities.
// Prototype coefficients, not calibrated historical construction costs.
// One additional slot takes two local worker-years plus one whole physical
// finished good and one timber unit (or one extra finished good as pre-made
// construction material). No external credit or guaranteed sales. Local
// collective investment is material use, not new regional purchasing power.
import {count} from '../engine/src/models/numeric.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {householdFoodReserve,takeLocalLabor} from './prototype-household-economy.mjs'
const sectors=['mine','smelter','smith']
const policy=Object.freeze({version:1,mode:'expandable',workersPerSlot:2,baseGoodsPerSlot:1,timberPerSlot:1,substituteGoodsPerSlot:1,maxAddedPerSectorPerYear:1})
const sum=o=>sectors.reduce((n,k)=>n+o[k],0)
export function initializeFacilityEconomy(world,initialMineSlots){
 world.prototypeFacilityEconomy={...policy,initialMineSlots:count(initialMineSlots,'initial mine slots')}
 const deposits=new Map()
 for(const d of world.mineralDeposits)deposits.set(d.tileId,(deposits.get(d.tileId)??0)+1)
 for(const t of world.tiles)t.facilityCapacity={mine:initialMineSlots*(deposits.get(t.id)??0),smelter:world.prototypeToolEconomy.primitiveSmelterSlots,smith:world.prototypeToolEconomy.primitiveSmithSlots}
}
export function openingToolFacility(world,tile,sector){
 if(world.prototypeFacilityEconomy)return tile.facilityCapacity[sector]
 const p=world.prototypeToolEconomy
 return sector==='smith'?p.primitiveSmithSlots:p.primitiveSmelterSlots
}
// Actual paid shipment establishes a candidate commercial connection; the
// buyer's remaining physical purchasing power and unmet quantity form only a
// one-year signal, not a forward obligation. Attribute each buyer once.
export function fundedToolBacklog(world,toolPlan){
 const out=new Map(),seen=new Set(),p=world.prototypeToolEconomy,scale=goodsScale(world),price=Math.round(p.toolPriceGoods*scale)+Math.round(p.shippingGoods*scale)
 for(const s of toolPlan.shipments){
  if(seen.has(s.buyer))continue
  const b=toolPlan.rows.get(s.buyer),n=Math.min(b.unfilled,Math.floor(Math.max(0,b.openingGoods-b.foodReserve-b.paid)/price))
  if(b.foodUnmet||n<=0)continue
  seen.add(s.buyer);out.set(s.source,count((out.get(s.source)??0)+n,'funded tool backlog'))
 }
 return out
}
export function planFacilityEconomy(world,snapshot,{toolPlan,labor,food,priceQuotes,dailyEnergy,merchantPlan=null}){
 const p=world.prototypeFacilityEconomy,rows=new Map(),operations=[]
 if(!p)return {rows,operations,next:snapshot}
 const scale=goodsScale(world),stock=new Map(snapshot.industrialInventory),backlog=fundedToolBacklog(world,toolPlan),deposits=new Map(world.tiles.map(t=>[t.id,[]]))
 for(const d of world.mineralDeposits)deposits.get(d.tileId).push(d)
 const use=(id,n)=>{if(!n)return;stock.set(id,count(stock.get(id)-n,'construction materials'));operations.push({kind:'industrialStockFlow',source:id,produced:0,consumed:n,discarded:0})}
 for(const t of world.tiles){
  const id=t.id,opening={...t.facilityCapacity},closing={...opening},built={mine:0,smelter:0,smith:0},r=toolPlan.rows.get(id),f=food.get(id),l=labor.get(id),goodsId='goods:'+id,woodId='wood:'+id
  const openingGoods=stock.get(goodsId),openingWood=stock.get(woodId)??0
  const foodReserve=householdFoodReserve({population:snapshot.population.get(id),food:snapshot.food.get(id),harvest:f.harvest,openingPopulation:f.openingPopulation,dailyEnergy,forecastShare:world.prototypeFoodCommerce.forecastShare,quote:priceQuotes.get(id).foodQuote,baseLot:world.prototypeFoodCommerce.maxKcalPerGoods,scale})
  const budget=f.unmet?0:Math.max(0,openingGoods-foodReserve),neighborBacklog=Math.max(backlog.get(id)??0,merchantPlan?.bySite.get(id)?.preorderId?merchantPlan.bySite.get(id).fundedFollowup:0)
  // A food-secure community can invest for its own unfilled productive
  // tool need; cap this demand signal by actual discretionary goods.
  const localBacklog=Math.min(r.unfilled,Math.floor(budget/(world.prototypeToolEconomy.toolPriceGoods*scale))),demand=count(neighborBacklog+localBacklog,'construction demand')
  const mineReserve=deposits.get(id).reduce((n,d)=>n+(snapshot.reserves.get(d.id)??0),0)
  const oreIds=new Set(deposits.get(id).map(d=>d.inventoryId??'ore-stock')),oreStock=[...oreIds].reduce((n,k)=>n+(stock.get(k)??0),0),metalStock=stock.get('tool-metal:'+id)
  const binding={
   mine:opening.mine>0&&r.mineWorkers>=opening.mine&&mineReserve>0&&oreStock===0&&metalStock<2,
   smelter:opening.smelter>0&&r.smelters>=opening.smelter&&(mineReserve>0||oreStock>0),
   smith:opening.smith>0&&r.smiths>=opening.smith&&(mineReserve>0||oreStock>0||metalStock>=2)
  }
  const merchant=merchantPlan?.bySite.get(id),merchantBuilt={mine:0,smelter:0,smith:0}
  if(merchant)for(const k of sectors){merchantBuilt[k]=built[k]=merchant.slots[k];closing[k]+=built[k]}
  const evidence={year:world.year+1,opening,closing,built,binding,...(world.prototypeMerchantFacilities?{merchantBuilt}:{}),neighborBacklog,localBacklog,demand,mineReserve,oreStock,metalStock,openingGoods,openingWood,foodReserve,foodUnmet:f.unmet,availableGoods:budget,workers:merchant?.workers??0,goodsUsed:0,woodUsed:0,blocked:{}}
  // Extend saturated bottlenecks only. A new slot cannot be used in the
  // same year; this stage follows all production and commodity shipments.
  for(const k of sectors){
   if(merchantBuilt[k]){evidence.blocked[k]='merchant-built';continue}
   if(!demand){evidence.blocked[k]='no-funded-or-local-demand';continue}
   if(!binding[k]){evidence.blocked[k]='not-capacity-bound';continue}
   if(f.unmet){evidence.blocked[k]='food-first';continue}
   const timber=(stock.get(woodId)??0)>=p.timberPerSlot?p.timberPerSlot:0
   const goods=(p.baseGoodsPerSlot+(timber?0:p.substituteGoodsPerSlot))*scale
   if(evidence.goodsUsed+goods>budget){evidence.blocked[k]='no-investment-materials';continue}
   if(l.remaining<p.workersPerSlot){evidence.blocked[k]='no-workers';continue}
   takeLocalLabor(l,'construction',p.workersPerSlot)
   if(timber)use(woodId,timber)
   use(goodsId,goods)
   built[k]=1;closing[k]=count(opening[k]+1,'new facility capacity');evidence.workers+=p.workersPerSlot;evidence.goodsUsed+=goods;evidence.woodUsed+=timber;evidence.blocked[k]='built'
  }
  rows.set(id,evidence)
 }
 const ledger=new ConservationLedger(snapshot);if(operations.length)ledger.commit('facility-construction-preview',operations)
 return {rows,operations,next:ledger.snapshot()}
}
export function applyFacilityEconomy(world,plan){
 if(!world.prototypeFacilityEconomy)return
 for(const t of world.tiles){const e=plan.rows.get(t.id);t.facilityCapacity={...e.closing};t.facilityEvidence=e}
}
export function validateFacilityEconomy(world,snapshot,mode){
 const p=world.prototypeFacilityEconomy
 if(mode!==undefined&&(!['legacy','expandable'].includes(mode)||(mode==='expandable')!==!!p))throw RangeError('facility policy mismatch')
 if(!p)return
 if(Object.keys(p).length!==Object.keys(policy).length+1||Object.keys(policy).some(k=>p[k]!==policy[k])||!world.prototypeToolEconomy||!world.prototypeInvestment)throw RangeError('facility settings')
 count(p.initialMineSlots,'initial mine slots')
 const deposits=new Map();for(const d of world.mineralDeposits)deposits.set(d.tileId,(deposits.get(d.tileId)??0)+1)
 const scale=goodsScale(world)
 for(const t of world.tiles){
  const c=t.facilityCapacity
  if(!c||Object.keys(c).length!==3)throw RangeError('facility capacity')
  for(const k of sectors)count(c[k],'facility slots')
  if(!world.year){if(c.mine!==p.initialMineSlots*(deposits.get(t.id)??0)||c.smelter!==world.prototypeToolEconomy.primitiveSmelterSlots||c.smith!==world.prototypeToolEconomy.primitiveSmithSlots)throw RangeError('initial facility capacity');continue}
  const e=t.facilityEvidence,r=t.toolEconomyEvidence,l=t.localEconomyEvidence
  if(!e||e.year!==world.year||!r||!l)throw RangeError('facility evidence year')
  for(const k of ['neighborBacklog','localBacklog','demand','mineReserve','oreStock','metalStock','openingGoods','openingWood','foodReserve','foodUnmet','availableGoods','workers','goodsUsed','woodUsed'])count(e[k],k)
  for(const k of sectors){
   count(e.opening[k],'opening slots');count(e.built[k],'built slots')
   const external=world.prototypeMerchantFacilities?count(e.merchantBuilt[k],'merchant slots'):0
   if(external>e.built[k]||e.built[k]>p.maxAddedPerSectorPerYear||c[k]!==e.closing[k]||c[k]!==e.opening[k]+e.built[k]||e.built[k]&&(!e.binding[k]||!e.demand||(external?e.blocked[k]!=='merchant-built':e.foodUnmet||e.blocked[k]!=='built')))throw RangeError('facility slot conservation')
  }
  const n=sum(e.built),localN=n-(world.prototypeMerchantFacilities?sum(e.merchantBuilt):0),timberBuilds=e.woodUsed/p.timberPerSlot
  if(!Number.isInteger(timberBuilds)||timberBuilds>localN||e.woodUsed>e.openingWood||e.workers!==n*p.workersPerSlot||l.construction!==e.workers||e.demand!==e.neighborBacklog+e.localBacklog||e.availableGoods!==(e.foodUnmet?0:Math.max(0,e.openingGoods-e.foodReserve))||e.goodsUsed!==(localN*p.baseGoodsPerSlot+(localN-timberBuilds)*p.substituteGoodsPerSlot)*scale||e.goodsUsed>e.availableGoods||r.mineWorkers>e.opening.mine||r.smelters>e.opening.smelter||r.smiths>e.opening.smith)throw RangeError('facility material or labor conservation')
 }
}
