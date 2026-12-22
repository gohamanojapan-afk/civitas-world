// NS004b: observe current buyer stock and seller stock, then generate funded
// sector orders. Targets, posted quotes, technologies and market admission
// are supplied by the trusted controller; no exogenous requested lot count.
import {count} from '../engine/src/models/numeric.mjs'
import {inventoryDemand,demandedWholeLots} from '../engine/src/models/sector-demand.mjs'
import {planFundedSectorOrders} from './prototype-funded-sector-orders.mjs'
const key=(pool,id)=>JSON.stringify([pool,id])
const cmp=(a,b)=>a<b?-1:a>b?1:0
const id=x=>typeof x==='string'&&x.length>0
const moneyStock=x=>x.startsWith('sector-payroll:')||x.startsWith('sector-buyer:')
export function planSectorOpportunities(snapshot,{demands,opportunities,recipes,capacity,protectedGoods=new Map()}){
 if(!Array.isArray(demands)||!Array.isArray(opportunities)||!(recipes instanceof Map))throw TypeError('sector opportunity inputs required')
 const byDemand=new Map(),usedBuyerStocks=new Set(),usedIds=new Set(),sellerStocks=new Map(),diagnostics=[],purchaseDemand=new Map(),requests=[]
 const moneyAccounts=new Set([...demands.map(d=>d.buyer),...opportunities.map(o=>o.employer)])
 for(const d of demands){
  if(!id(d.id)||byDemand.has(d.id)||!id(d.buyer)||!id(d.stock)||!['food','industrialInventory'].includes(d.pool)||usedBuyerStocks.has(key(d.pool,d.stock)))throw RangeError('unique demand stock required')
  if(d.pool==='industrialInventory'&&(moneyAccounts.has(d.stock)||moneyStock(d.stock)))throw RangeError('buyer stock overlaps funds')
  count(snapshot.industrialInventory.get(d.buyer),'buyer balance')
  const openingUnits=count(snapshot[d.pool].get(d.stock),'buyer inventory'),targetUnits=count(d.targetUnits,'target units')
  usedBuyerStocks.add(key(d.pool,d.stock));byDemand.set(d.id,{...d,openingUnits,targetUnits,existing:0})
 }
 const candidates=[]
 for(const o of opportunities){
  if(!id(o.id)||usedIds.has(o.id)||!id(o.employer)||!Array.isArray(o.claims)||Object.hasOwn(o,'requestedLots'))throw RangeError('unique opportunity, no predefined lot count')
  usedIds.add(o.id)
  count(snapshot.industrialInventory.get(o.employer),'employer balance')
  const d=byDemand.get(o.demandId),r=recipes.get(o.id)
  if(!d||!r||r.sector!==o.sector||r.buyerStock!==d.stock||d.buyer===o.employer)throw RangeError('opportunity/market mismatch')
  const inputs=o.claims.filter(c=>c.pool!=='capacity')
  const expectedPool=['farm','transport'].includes(o.sector)?'food':'industrialInventory'
  if(d.pool!==expectedPool||!id(r.stock)||usedBuyerStocks.has(key(d.pool,r.stock))||d.pool==='industrialInventory'&&(moneyAccounts.has(r.stock)||moneyStock(r.stock)))throw RangeError('output stock mismatch')
  let unitsPerLot
  if(o.sector==='farm'||o.sector==='craft')unitsPerLot=r.outputPerLot
  else if(o.sector==='mine'&&inputs.length===1&&inputs[0].pool==='reserves')unitsPerLot=inputs[0].perLot
  else if(o.sector==='transport'&&inputs.length===1&&inputs[0].pool==='food'&&inputs[0].id===r.stock)unitsPerLot=inputs[0].perLot
  else throw RangeError('unknown physical lot size')
  if(!count(unitsPerLot,'output units per lot'))throw RangeError('positive output lot')
  const ask=count(o.askGoodsPerLot,'seller ask'),bid=count(o.bidGoodsPerLot,'buyer bid')
  if(!ask||!bid)throw RangeError('positive price quote required')
  const existing=count(snapshot[d.pool].get(r.stock),'seller inventory')
  const accessible=o.admitted===true&&ask<=bid
  // Existing product reduces the need to manufacture more. It is not sold
  // here; the existing-stock market needs a separate delivery transaction.
  // Freight instead transports opening sellable inventory, so do not subtract.
  if(accessible&&o.sector!=='transport'){
   const k=key(d.pool,r.stock),previous=sellerStocks.get(k)
   if(previous&&previous!==d.id)throw RangeError('seller inventory pledged to distinct markets')
   if(!previous){sellerStocks.set(k,d.id);d.existing=count(d.existing+existing,'existing seller output')}
  }
  candidates.push({o,d,unitsPerLot,ask,accessible})
 }
 const marketOpening=new Map(),demandRows=[]
 const observe=(pool,id,amount)=>marketOpening.set(key(pool,id),{pool,id,amount})
 for(const d of byDemand.values())observe(d.pool,d.stock,d.openingUnits)
 for(const {o,d} of candidates){const r=recipes.get(o.id);observe(d.pool,r.stock,snapshot[d.pool].get(r.stock))}
 for(const d of [...byDemand.values()].sort((a,b)=>cmp(a.id,b.id))){
  const observed=inventoryDemand({targetUnits:d.targetUnits,openingUnits:d.openingUnits,availableExistingUnits:d.existing})
  purchaseDemand.set(d.id,observed.newProductionGap)
  demandRows.push({id:d.id,stock:d.stock,openingUnits:d.openingUnits,targetUnits:d.targetUnits,existingSellerUnits:d.existing,...observed})
 }
 for(const {o,d,unitsPerLot,ask,accessible} of candidates.sort((a,b)=>cmp(a.o.id,b.o.id))){
  const wanted=demandedWholeLots(purchaseDemand.get(d.id),unitsPerLot)
  const reason=o.admitted!==true?'market-inaccessible':!accessible?'bid-below-ask':!wanted?'no-whole-lot-demand':null
  diagnostics.push({id:o.id,sector:o.sector,demandId:d.id,wantedLots:reason?0:wanted,reason})
  if(reason)continue
  // Quotes and production technology are fixed for this batch; demand is shared
  // across rival suppliers in the funded planner, not re-used per supplier.
  requests.push({id:o.id,site:o.site,sector:o.sector,employer:o.employer,buyer:d.buyer,requestedLots:wanted,workDaysPerLot:o.workDaysPerLot,wagePerDay:o.wagePerDay,operatingGoodsPerLot:o.operatingGoodsPerLot,buyerGoodsPerLot:ask,claims:o.claims,demandId:d.id,demandUnitsPerLot:unitsPerLot})
 }
 const posting=planFundedSectorOrders(snapshot,{requests,capacity,protectedGoods,purchaseDemand})
 posting.marketOpening=marketOpening
 posting.demandDestinations=new Map([...byDemand].map(([id,d])=>[id,{pool:d.pool,stock:d.stock,buyer:d.buyer}]))
 return {posting,demandRows,diagnostics,requests}
}
