// Integrated 256: real one-year funded orders. Supplier receives a risk-bearing
// advance of half the product price; remaining price and freight are escrowed.
// No credit creation, no promised output; undelivered escrow is refunded.
import {count} from '../engine/src/models/numeric.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {householdFoodReserve} from './prototype-household-economy.mjs'
import {createInformalTradeGate} from './prototype-informal-commerce.mjs'
const settings=Object.freeze({version:1,mode:'prepaid',term:1,advanceShare:.5,maxKits:3})
export const toolOrderEscrow=id=>'tool-order-escrow:'+id
export const toolPreorderInventoryEntries=ids=>ids.map(id=>[toolOrderEscrow(id),0])
export function initializeToolPreorders(w){w.prototypeToolPreorders={...settings};w.toolPreorders=[];w.toolPreorderSettlements=[]}
export function toolOrderPrices(w){const scale=goodsScale(w),p=w.prototypeToolEconomy,price=Math.round(p.toolPriceGoods*scale),freight=Math.round(p.shippingGoods*scale),advance=Math.floor(price*settings.advanceShare);return {price,freight,advance,escrow:price+freight-advance}}
const pair=(a,b)=>JSON.stringify([a,b].sort())
export function planToolPreorders(w,snapshot,{toolPlan,labor,food,priceQuotes,dailyEnergy}){
 const orders=[],operations=[],diagnostics={}
 if(!w.prototypeToolPreorders)return {orders,operations,diagnostics,next:snapshot}
 const p=w.prototypeToolPreorders,prices=toolOrderPrices(w),scale=goodsScale(w),stock=new Map(snapshot.industrialInventory),tiles=new Map(w.tiles.map(t=>[t.id,t])),physical=w.prototypeTransportLinks===undefined?null:new Map(w.prototypeTransportLinks.map(x=>[x.id,x.capacity])),gate=createInformalTradeGate(w,snapshot,physical),ore=new Map(),reserved=new Map(),year=w.year+1
 for(const d of w.mineralDeposits)ore.set(d.tileId,(ore.get(d.tileId)??0)+(snapshot.reserves.get(d.id)??0)+(stock.get(d.inventoryId??'ore-stock')??0))
 const failed=new Set(toolPlan.preorderSettlements.filter(x=>x.delivered<x.order.quantity).map(x=>pair(x.order.buyer,x.order.source)))
 const bump=k=>diagnostics[k]=(diagnostics[k]??0)+1
 const move=(from,to,n)=>{if(!n)return;stock.set(from,count(stock.get(from)-n,'order stock'));stock.set(to,count(stock.get(to)+n,'order stock'));operations.push({kind:'moveIndustrialStock',from,to,amount:n})}
 for(const [id,t] of tiles){
  const r=toolPlan.rows.get(id),f=food.get(id)
  if(!r.unfilled)continue
  bump('unfilled')
  if(f.unmet){bump('food-first');continue}
  const reserve=householdFoodReserve({population:snapshot.population.get(id),food:snapshot.food.get(id),harvest:f.harvest,openingPopulation:f.openingPopulation,dailyEnergy,forecastShare:w.prototypeFoodCommerce.forecastShare,quote:priceQuotes.get(id).foodQuote,baseLot:w.prototypeFoodCommerce.maxKcalPerGoods,scale})
  const opening=stock.get('goods:'+id),funded=Math.min(r.unfilled,Math.floor(Math.max(0,opening-reserve)/(prices.price+prices.freight)),p.maxKits)
  if(!funded){bump('no-discretionary-goods');continue}
  // Buy from a reachable real producer, including one without any prior sale.
  // No more contracts than the existing smith slots and estimated physical
  // supply. This is a forecast, not a guarantee that next year's labor exists.
  const candidates=t.neighbors.map(k=>tiles.get(k)).filter(s=>s&&!gate(s,t).reason&&!failed.has(pair(s.id,id))).map(s=>{
   const x=toolPlan.rows.get(s.id),spare=Math.max(0,x.closing-x.demand),material=(ore.get(s.id)??0)+Math.floor(x.closingMetal/2)
   const potential=Math.min(s.facilityCapacity.smith,material),room=Math.max(0,spare+potential-(reserved.get(s.id)??0)),edge=physical===null?Infinity:Math.floor(physical.get(pair(s.id,id))/w.prototypeToolEconomy.cargoEquivalentKcalPerKit)
   return {s,n:Math.min(funded,room,edge,w.prototypeToolEconomy.shipmentKitCap),spare}
  }).filter(x=>x.n>0).sort((a,b)=>b.n-a.n||b.spare-a.spare||a.s.id.localeCompare(b.s.id))
  const c=candidates[0]
  if(!c){bump('no-reachable-supplier');continue}
  const quantity=c.n,source=c.s.id,advance=quantity*prices.advance,escrow=quantity*prices.escrow
  move('goods:'+id,'goods:'+source,advance);move('goods:'+id,toolOrderEscrow(id),escrow)
  orders.push({id:'tool-preorder:'+JSON.stringify([year,id,source]),buyer:id,source,createdYear:year,dueYear:year+1,quantity,advance,escrow,total:advance+escrow,openingGoods:opening,foodReserve:reserve})
  reserved.set(source,(reserved.get(source)??0)+quantity);bump('ordered')
 }
 const ledger=new ConservationLedger(snapshot);if(operations.length)ledger.commit('tool-preorders-preview',operations)
 return {orders,operations,diagnostics,next:ledger.snapshot()}
}
export function applyToolPreorders(w,plan,toolPlan){if(w.prototypeToolPreorders){w.toolPreorders=plan.orders;w.toolPreorderSettlements=toolPlan.preorderSettlements;w.toolPreorderDiagnostics=plan.diagnostics}}
export function validateToolPreorders(w,snapshot,mode){
 const p=w.prototypeToolPreorders
 if(mode!==undefined&&(!['legacy','prepaid'].includes(mode)||(mode==='prepaid')!==!!p))throw RangeError('tool preorder policy mismatch')
 if(!p)return
 if(Object.keys(p).length!==Object.keys(settings).length||Object.keys(settings).some(k=>p[k]!==settings[k])||!w.prototypeMerchantFacilities)throw RangeError('tool preorder settings')
 const tiles=new Map(w.tiles.map(t=>[t.id,t])),prices=toolOrderPrices(w),active=new Map(),settled=new Set()
 const verify=(x,year)=>{
  const a=tiles.get(x.source),b=tiles.get(x.buyer)
  for(const k of ['createdYear','dueYear','quantity','advance','escrow','total','openingGoods','foodReserve'])count(x[k],k)
  if(!a||!b||a===b||!a.neighbors.includes(b.id)||!b.neighbors.includes(a.id)||!x.quantity||x.quantity>p.maxKits||x.createdYear!==year||x.dueYear!==year+1||x.id!=='tool-preorder:'+JSON.stringify([year,b.id,a.id])||x.advance!==x.quantity*prices.advance||x.escrow!==x.quantity*prices.escrow||x.total!==x.advance+x.escrow||x.total>Math.max(0,x.openingGoods-x.foodReserve))throw RangeError('tool preorder evidence')
 }
 for(const x of w.toolPreorders){verify(x,w.year);if(active.has(x.buyer)||tiles.get(x.buyer).toolEconomyEvidence?.foodUnmet||x.quantity>tiles.get(x.buyer).toolEconomyEvidence?.unfilled)throw RangeError('tool preorder duplicate or food priority');active.set(x.buyer,x)}
 for(const s of w.toolPreorderSettlements){const x=s.order;verify(x,w.year-1);if(settled.has(x.buyer)||count(s.delivered,'delivered')>x.quantity||s.refund!==(x.quantity-s.delivered)*prices.escrow||s.lostAdvance!==(x.quantity-s.delivered)*prices.advance||s.paidOnDelivery!==s.delivered*prices.escrow)throw RangeError('tool preorder settlement');settled.add(x.buyer);const shipments=(w.toolShipments??[]).filter(q=>q.preorderId===x.id);if(shipments.reduce((n,q)=>n+q.quantity,0)!==s.delivered||shipments.some(q=>q.source!==x.source||q.buyer!==x.buyer))throw RangeError('tool preorder delivery mismatch')}
 for(const q of w.toolShipments??[])if(q.preorderId&&!w.toolPreorderSettlements.some(s=>s.order.id===q.preorderId))throw RangeError('unbacked tool preorder shipment')
 for(const id of tiles.keys())if(snapshot.industrialInventory.get(toolOrderEscrow(id))!==(active.get(id)?.escrow??0))throw RangeError('tool preorder escrow mismatch')
}
