import {toolOrderEscrow,toolOrderPrices} from './prototype-tool-preorders.mjs'
import {facilityRoyaltyId,facilityWorkingId,facilityRoyaltyPerKit} from './prototype-merchant-facilities.mjs'
import {openingToolFacility} from './prototype-facility-economy.mjs'
// Integrated 253: durable tool kits; all coefficients are provisional.
// One ore lot yields two metal subunits; new tool kit costs two, repair one.
// Food-first funded direct orders; annual wear precedes year-end manufacture.
// New or repaired tools become usable only next year.
import {count} from '../engine/src/models/numeric.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {householdFoodReserve,takeLocalLabor} from './prototype-household-economy.mjs'
import {createInformalTradeGate} from './prototype-informal-commerce.mjs'

const settings=Object.freeze({version:1,mode:'durable',farmWorkersPerKit:5,mineWorkersPerKit:2,farmManualFactor:.75,mineManualFactor:.5,wearPercent:20,toolPriceGoods:2,shippingGoods:.25,shipmentKitCap:10,cargoEquivalentKcalPerKit:10000,primitiveSmithSlots:2,primitiveSmelterSlots:2})
export const toolSettings=()=>({...settings})
export const toolId=id=>'tools:'+id
export const wornId=id=>'worn-tools:'+id
export const metalId=id=>'tool-metal:'+id
export const toolInventoryEntries=ids=>ids.flatMap(id=>[[toolId(id),0],[wornId(id),0],[metalId(id),0]])
export const farmToolNeed=(p,n)=>Math.ceil(n/p.farmWorkersPerKit)
export const mineToolNeed=(p,n)=>Math.ceil(n/p.mineWorkersPerKit)
export function toolEfficiency(stock,need,manual){
 return need?manual+(1-manual)*Math.min(1,stock/need):1
}
export function cropToolFactor(world,snapshot,id,workers){
 const p=world.prototypeToolEconomy
 return p?toolEfficiency(count(snapshot.industrialInventory.get(toolId(id)),'opening tool kits'),farmToolNeed(p,workers),p.farmManualFactor):1
}
export function mineToolLimit(world,available,planned){
 const p=world.prototypeToolEconomy
 return p&&planned?Math.max(1,Math.floor(planned*toolEfficiency(available,mineToolNeed(p,planned),p.mineManualFactor))):planned
}
const pair=(a,b)=>JSON.stringify([a,b].sort())
const add=(a,b)=>count(a+b,'tool stock total')
export function planToolEconomy(world,snapshot,{labor,food,priceQuotes,dailyEnergy,cropWorkers,miningWorkers}){
 const p=world.prototypeToolEconomy,rows=new Map(),operations=[],shipments=[],preorderSettlements=[],preorderDelivered=new Map()
 if(!p)return {rows,operations,shipments,preorderSettlements,next:snapshot}
 const stock=new Map(snapshot.industrialInventory),tiles=new Map(world.tiles.map(t=>[t.id,t])),oreIds=new Map(world.tiles.map(t=>[t.id,[]]))
 const oreOwner=new Map(),oreReserves=new Map(),projectsBySite=new Map((world.merchantFacilityProjects??[]).map(x=>[x.site,x]))
 for(const d of world.mineralDeposits){const k=d.inventoryId??'ore-stock';if(oreOwner.has(k)&&oreOwner.get(k)!==d.tileId)throw RangeError('tool ore storage must be tile owned');oreOwner.set(k,d.tileId);oreReserves.set(d.tileId,(oreReserves.get(d.tileId)??0)+(snapshot.reserves.get(d.id)??0));if(!oreIds.get(d.tileId).includes(k))oreIds.get(d.tileId).push(k)}
 const scale=goodsScale(world),price=Math.round(p.toolPriceGoods*scale),freight=Math.round(p.shippingGoods*scale),physical=world.prototypeTransportLinks===undefined?null:new Map(world.prototypeTransportLinks.map(x=>[x.id,x.capacity])),gate=createInformalTradeGate(world,snapshot,physical),edgeRemaining=physical===null?null:new Map(physical)
 const move=(from,to,n)=>{if(!n)return;stock.set(from,count(stock.get(from)-n,'tool transfer source'));stock.set(to,add(stock.get(to),n));operations.push({kind:'moveIndustrialStock',from,to,amount:n})}
 const flow=(source,produced,consumed)=>{if(!produced&&!consumed)return;stock.set(source,count(stock.get(source)+produced-consumed,'physical tool stock'));operations.push({kind:'industrialStockFlow',source,produced,consumed,discarded:0})}
 for(const t of world.tiles){
  const id=t.id,opening=stock.get(toolId(id)),farm=farmToolNeed(p,cropWorkers.get(id)),mineWorkers=miningWorkers.get(id)??0,mineTarget=world.prototypeFacilityEconomy?Math.min(t.facilityCapacity.mine,mineWorkers+labor.get(id).remaining,mineWorkers+(oreReserves.get(id)??0)):mineWorkers,mine=mineToolNeed(p,mineTarget),used=Math.min(opening,farm+mineToolNeed(p,mineWorkers)),prior=t.toolEconomyEvidence?.wearRemainder??0,w=used*p.wearPercent+prior,worn=Math.min(used,Math.floor(w/100)),e=food.get(id),budget0=stock.get('goods:'+id)
  const reserve=householdFoodReserve({population:snapshot.population.get(id),food:snapshot.food.get(id),harvest:e.harvest,openingPopulation:e.openingPopulation,dailyEnergy,forecastShare:world.prototypeFoodCommerce.forecastShare,quote:priceQuotes.get(id).foodQuote,baseLot:world.prototypeFoodCommerce.maxKcalPerGoods,scale})
  rows.set(id,{year:world.year+1,opening,openingWorn:stock.get(wornId(id)),openingMetal:stock.get(metalId(id)),farmWorkers:cropWorkers.get(id),mineWorkers,...(world.prototypeFacilityEconomy?{mineTargetWorkers:mineTarget}:{}),farmDemand:farm,mineDemand:mine,demand:farm+mine,used,worn,openingWearRemainder:prior,wearRemainder:w%100,oreUsed:0,metalMade:0,newKits:0,repaired:0,bought:0,sold:0,paid:0,received:0,...(world.prototypeMerchantFacilities?{royaltiesPaid:0,royaltyKits:0,netReceived:0,fundedOwnKits:0,fundedOwnPayment:0}:{}),smelters:0,smiths:0,carriers:0,openingGoods:budget0,foodReserve:reserve,foodUnmet:e.unmet,budget:e.unmet?0:Math.max(0,budget0-reserve)})
  move(toolId(id),wornId(id),worn)
 }
 const oreSource=id=>oreIds.get(id).find(k=>stock.get(k)>0)
 function make(id,repair,spare=0){
  const l=labor.get(id),r=rows.get(id),needed=repair?1:2,short=stock.get(metalId(id))<needed,source=short?oreSource(id):null
  if(r.smiths>=openingToolFacility(world,tiles.get(id),'smith')||short&&r.smelters>=openingToolFacility(world,tiles.get(id),'smelter')||l.remaining<1+Number(short)+spare||short&&!source||repair&&!stock.get(wornId(id)))return false
  if(short){takeLocalLabor(l,'toolIndustry',1);flow(source,0,1);flow(metalId(id),2,0);r.oreUsed++;r.metalMade+=2;r.smelters++}
  takeLocalLabor(l,'toolIndustry',1);flow(metalId(id),0,needed)
  if(repair){flow(wornId(id),0,1);r.repaired++}else r.newKits++
  flow(toolId(id),1,0);r.smiths++;return true
 }
 // Deliver last year's funded orders before spot sales or self-provision.
 // A closed route or production failure refunds every undelivered escrow
 // subunit; the explicitly risk-bearing supplier advance is not refundable.
 if(world.prototypeToolPreorders)for(const order of world.toolPreorders){
  const {source,buyer}=order,s=tiles.get(source),t=tiles.get(buyer),a=rows.get(source),r=rows.get(buyer),l=labor.get(source),project=projectsBySite.get(source),prices=toolOrderPrices(world)
  let n=gate(s,t).reason||!l.remaining?0:order.quantity
  if(physical!==null)n=Math.min(n,Math.floor((edgeRemaining.get(pair(source,buyer))??0)/p.cargoEquivalentKcalPerKit))
  let q=0,royaltyKits=0
  while(q<n){
   if(stock.get(toolId(source))<=a.demand){
    if(!make(source,false,1))break
    if(project&&a.smiths>s.facilityCapacity.smith-project.slots.smith)royaltyKits++
   }
   move(toolId(source),toolId(buyer),1);q++
  }
  const paidOnDelivery=q*prices.escrow,refund=(order.quantity-q)*prices.escrow,lostAdvance=(order.quantity-q)*prices.advance
  if(q){
   if(edgeRemaining!==null){const key=pair(source,buyer);edgeRemaining.set(key,edgeRemaining.get(key)-q*p.cargoEquivalentKcalPerKit)}
   takeLocalLabor(l,'toolTransport',1)
   const royalty=royaltyKits?royaltyKits*facilityRoyaltyPerKit(world):0
   move(toolOrderEscrow(buyer),'goods:'+source,paidOnDelivery-royalty);if(royalty)move(toolOrderEscrow(buyer),facilityRoyaltyId(project.owner),royalty)
   r.bought+=q;a.sold+=q;a.received+=paidOnDelivery;a.carriers++;a.royaltiesPaid+=royalty;a.royaltyKits+=royaltyKits;a.netReceived+=paidOnDelivery-royalty
   preorderDelivered.set(JSON.stringify([source,buyer]),q)
   shipments.push({source,buyer,quantity:q,payment:q*(price+freight),preorderId:order.id,priorAdvance:q*prices.advance,royalties:royalty?[{projectId:project.id,owner:project.owner,kits:royaltyKits,payment:royalty}]:[]})
  }
  move(toolOrderEscrow(buyer),'goods:'+buyer,refund)
  preorderSettlements.push({order,delivered:q,paidOnDelivery,refund,lostAdvance})
 }
 if(world.prototypeFacilityEconomy)for(const [id,r] of rows){
  while(stock.get(toolId(id))<r.demand){
   const paid=r.foodUnmet&&projectsBySite.has(id)&&stock.get(toolId(id))>=r.farmDemand&&(stock.get(facilityWorkingId(id))??0)>=price
   if(r.foodUnmet&&!paid||!make(id,paid?false:stock.get(wornId(id))>0))break
   if(paid){move(facilityWorkingId(id),'goods:'+id,price);r.fundedOwnKits++;r.fundedOwnPayment+=price}
  }
 }
 // Orders supported by actual goods after food and next-year food reserve.
 // Seller must have real material and labor; no credit or speculative wages.
 // Direct shipment, bounded per edge, paid carrier work at seller.
 for(const [id,t] of tiles){
  const r=rows.get(id),afford=()=>Math.floor((r.budget-r.paid)/(price+freight))
  for(const source of [...t.neighbors].sort()){
   const s=tiles.get(source),a=rows.get(source),l=labor.get(source)
   if(!s||gate(s,t).reason||!l.remaining||!afford())continue
   let n=Math.min(p.shipmentKitCap-(preorderDelivered.get(JSON.stringify([source,id]))??0),Math.max(0,r.demand-stock.get(toolId(id))),afford())
   if(physical!==null)n=Math.min(n,Math.floor(edgeRemaining.get(pair(id,source))/p.cargoEquivalentKcalPerKit))
   if(!n)continue
   let q=0,royaltyKits=0
   const project=projectsBySite.get(source)
   while(q<n){
    if(stock.get(toolId(source))<=a.demand){
     if(!make(source,false,1))break
     if(project&&a.smiths>s.facilityCapacity.smith-project.slots.smith)royaltyKits++
    }
    move(toolId(source),toolId(id),1);q++
   }
   if(q){if(edgeRemaining!==null){const key=pair(id,source);edgeRemaining.set(key,edgeRemaining.get(key)-q*p.cargoEquivalentKcalPerKit)}takeLocalLabor(l,'toolTransport',1);const payment=q*(price+freight),royalty=royaltyKits?royaltyKits*facilityRoyaltyPerKit(world):0;move('goods:'+id,'goods:'+source,payment-royalty);if(royalty)move('goods:'+id,facilityRoyaltyId(project.owner),royalty);r.bought+=q;r.paid+=payment;a.sold+=q;a.received+=payment;a.carriers++;if(world.prototypeMerchantFacilities){a.royaltiesPaid+=royalty;a.royaltyKits+=royaltyKits;a.netReceived+=payment-royalty}shipments.push({source,buyer:id,quantity:q,payment,...(world.prototypeMerchantFacilities?{royalties:royalty?[{projectId:project.id,owner:project.owner,kits:royaltyKits,payment:royalty}]:[]}:{} )})}
  }
 }
 // Self-provisioning uses actual residual resources and labor only; when
 // food remains unmet, preserve raw material for food purchasing power.
 for(const [id,r] of rows){
  if(!r.foodUnmet)while(stock.get(toolId(id))<r.demand){
   if(!make(id,stock.get(wornId(id))>0))break
  }
  r.closing=stock.get(toolId(id));r.closingWorn=stock.get(wornId(id));r.closingMetal=stock.get(metalId(id));r.unfilled=Math.max(0,r.demand-r.closing)
  delete r.budget
 }
 const ledger=new ConservationLedger(snapshot);if(operations.length)ledger.commit('tool-economy-preview',operations)
 return {rows,operations,shipments,preorderSettlements,next:ledger.snapshot()}
}
export function applyToolEconomy(world,plan){
 if(!world.prototypeToolEconomy)return
 world.toolShipments=plan.shipments
 for(const t of world.tiles)t.toolEconomyEvidence=plan.rows.get(t.id)
}
export function validateToolEconomy(world,snapshot,policy){
 const p=world.prototypeToolEconomy
 if(policy!==undefined&&(!['legacy','durable'].includes(policy)||(policy==='durable')!==!!p))throw RangeError('tool economy policy mismatch')
 if(!p)return
 if(Object.keys(p).length!==Object.keys(settings).length||Object.keys(settings).some(k=>p[k]!==settings[k])||!world.prototypeHouseholdEconomy||!world.prototypeInformalTrade)throw RangeError('tool economy settings')
 const journal=new Map(world.tiles.map(t=>[t.id,{bought:0,sold:0,paid:0,received:0,carriers:0,...(world.prototypeMerchantFacilities?{royaltiesPaid:0,royaltyKits:0,netReceived:0}:{})}]))
 for(const t of world.tiles)for(const id of [toolId(t.id),wornId(t.id),metalId(t.id)])count(snapshot.industrialInventory.get(id),'tool stock')
 if(!world.year)return
 const by=new Map(world.tiles.map(t=>[t.id,t])),scale=goodsScale(world)
 for(const x of world.toolShipments??[]){
  const a=by.get(x.source),b=by.get(x.buyer),n=count(x.quantity,'tool shipment')
  if(!a||!b||!a.neighbors.includes(b.id)||!b.neighbors.includes(a.id)||!n||n>p.shipmentKitCap||x.payment!==n*(Math.round(p.toolPriceGoods*scale)+Math.round(p.shippingGoods*scale)))throw RangeError('tool shipment evidence')
  const prior=x.preorderId?count(x.priorAdvance,'prior advance'):0
  if(x.preorderId?(!world.prototypeToolPreorders||prior!==n*toolOrderPrices(world).advance):x.priorAdvance!==undefined)throw RangeError('tool preorder shipment evidence')
  const receipt=x.payment-prior,s=journal.get(a.id),r=journal.get(b.id);s.sold+=n;s.received+=receipt;s.carriers++;r.bought+=n;if(!x.preorderId)r.paid+=x.payment
  if(world.prototypeMerchantFacilities){if(!Array.isArray(x.royalties))throw RangeError('missing tool royalty evidence');const k=x.royalties.reduce((a,v)=>a+count(v.kits,'royalty kits'),0),pay=x.royalties.reduce((a,v)=>a+count(v.payment,'royalty payment'),0);if(k>n||pay!==k*facilityRoyaltyPerKit(world)||pay>receipt)throw RangeError('invalid tool royalty');s.royaltiesPaid+=pay;s.royaltyKits+=k;s.netReceived+=receipt-pay}
 }
 for(const t of world.tiles){
  const e=t.toolEconomyEvidence,l=t.localEconomyEvidence,j=journal.get(t.id)
  if(!e||e.year!==world.year||!l)throw RangeError('tool economy evidence year')
  for(const k of ['opening','openingWorn','openingMetal','farmWorkers','mineWorkers','farmDemand','mineDemand','demand','used','worn','openingWearRemainder','wearRemainder','oreUsed','metalMade','newKits','repaired','bought','sold','paid','received','smelters','smiths','carriers','openingGoods','foodReserve','foodUnmet','closing','closingWorn','closingMetal','unfilled'])count(e[k],k)
  if(world.prototypeMerchantFacilities){for(const k of ['royaltiesPaid','royaltyKits','netReceived','fundedOwnKits','fundedOwnPayment'])count(e[k],k);if(e.netReceived+e.royaltiesPaid!==e.received||e.fundedOwnPayment!==e.fundedOwnKits*Math.round(p.toolPriceGoods*scale)||e.fundedOwnKits>e.newKits||e.royaltyKits>e.newKits-e.fundedOwnKits)throw RangeError('tool concession evidence')}
  if(e.farmDemand!==farmToolNeed(p,e.farmWorkers)||e.mineDemand!==mineToolNeed(p,world.prototypeFacilityEconomy?count(e.mineTargetWorkers,'planned mine workers'):e.mineWorkers)||world.prototypeFacilityEconomy&&(e.mineTargetWorkers<e.mineWorkers||e.mineTargetWorkers>(t.facilityEvidence?.opening.mine??-1))||e.demand!==e.farmDemand+e.mineDemand||e.used!==Math.min(e.opening,e.farmDemand+mineToolNeed(p,e.mineWorkers))||e.openingWearRemainder>=100||e.worn!==Math.min(e.used,Math.floor((e.used*p.wearPercent+e.openingWearRemainder)/100))||e.wearRemainder!==(e.used*p.wearPercent+e.openingWearRemainder)%100||e.metalMade!==e.oreUsed*2||e.smelters!==e.oreUsed||e.smelters>(world.prototypeFacilityEconomy?t.facilityEvidence?.opening.smelter??-1:p.primitiveSmelterSlots)||e.smiths!==e.newKits+e.repaired||e.smiths>(world.prototypeFacilityEconomy?t.facilityEvidence?.opening.smith??-1:p.primitiveSmithSlots)||e.opening+e.newKits+e.repaired+e.bought-e.sold-e.worn!==e.closing||e.openingWorn+e.worn-e.repaired!==e.closingWorn||e.openingMetal+e.metalMade-2*e.newKits-e.repaired!==e.closingMetal||e.closing!==snapshot.industrialInventory.get(toolId(t.id))||e.closingWorn!==snapshot.industrialInventory.get(wornId(t.id))||e.closingMetal!==snapshot.industrialInventory.get(metalId(t.id))||e.unfilled!==Math.max(0,e.demand-e.closing)||e.paid>(e.foodUnmet?0:Math.max(0,e.openingGoods-e.foodReserve))||e.farmWorkers>l.farm||e.mineWorkers>l.extraction||l.toolIndustry!==e.smelters+e.smiths||l.toolTransport!==e.carriers||Object.keys(j).some(k=>j[k]!==e[k]))throw RangeError('tool economy evidence mismatch')
 }
}
