// NS005b: isolated funded batch production + sale, using the existing ledger.
// Recipes and buyer acceptance are trusted controller inputs, not forecasts
// inferred by this module. One period, no inter-region travel for local pickup.
import {count} from '../engine/src/models/numeric.mjs'
import {operatingProfit} from '../engine/src/models/sm05.mjs'
import {planSectorLabor,planSectorPayroll} from './prototype-sector-labor.mjs'
import {sectorPayrollEscrow,sectorBuyerEscrow} from './prototype-funded-sector-orders.mjs'
const positive=(n,k)=>{if(!count(n,k))throw RangeError(k);return n}
const isEscrow=id=>id.startsWith('sector-payroll:')||id.startsWith('sector-buyer:')
export function executeSectorProduction(ledger,postingId,posting,capacity,cohorts,recipes,saleLimits=new Map()){
 if(!(recipes instanceof Map)||!(saleLimits instanceof Map))throw TypeError('recipe and sale limit maps required')
 const matching=planSectorLabor(ledger,postingId,posting,capacity,cohorts)
 const snapshot=ledger.snapshot(),orders=new Map(posting.orders.map(o=>[o.id,o])),matched=new Map(matching.orders.map(o=>[o.id,o.matchedLots]))
 if(recipes.size!==orders.size||[...recipes.keys(),...saleLimits.keys()].some(id=>!orders.has(id)))throw RangeError('recipe/order mismatch')
 const money=new Set([...posting.orders.flatMap(o=>[o.buyer,o.employer]),...cohorts.map(c=>c.payAccount)])
 const material=new Set(posting.orders.flatMap(o=>o.claims.filter(c=>c.pool==='industrialInventory').map(c=>c.id)))
 const physicalAccounts=new Map(),transitAccounts=new Set(),validated=new Map(),completedLots=new Map()
 const physical=(pool,id,{input=false,role='output',owner=null}={})=>{
  if(typeof id!=='string'||!id||!snapshot[pool]?.has(id)||pool==='industrialInventory'&&(money.has(id)||isEscrow(id)||(!input&&material.has(id))))throw RangeError('invalid physical stock account')
  const key=JSON.stringify([pool,id])
  const prior=physicalAccounts.get(key)
  if(prior&&(role==='output'||prior.role!==role||prior.owner!==owner))throw RangeError('overlapping physical stock accounts')
  physicalAccounts.set(key,{role,owner})
 }
 for(const o of posting.orders){
  const r=recipes.get(o.id),lots=matched.get(o.id),saleLimit=count(saleLimits.get(o.id)??lots,'accepted sale lots')
  if(!r||r.sector!==o.sector)throw RangeError('sector recipe required')
  const inputClaims=o.claims.filter(c=>c.pool!=='capacity')
  let quantity,produced=lots,sold=Math.min(lots,saleLimit)
  if(o.sector==='farm'){
   if(inputClaims.length||o.claims.filter(c=>c.pool==='capacity').length<2)throw RangeError('farm land and water constraints required')
   quantity=positive(r.outputPerLot,'harvest per lot')
   physical('food',r.stock);physical('food',r.buyerStock,{role:'buyer',owner:o.buyer})
  }else if(o.sector==='mine'){
   if(inputClaims.length!==1||inputClaims[0].pool!=='reserves')throw RangeError('mine reserve claim required')
   quantity=inputClaims[0].perLot
   physical('industrialInventory',r.stock);physical('industrialInventory',r.buyerStock,{role:'buyer',owner:o.buyer})
  }else if(o.sector==='craft'){
   if(inputClaims.length!==1||inputClaims[0].pool!=='industrialInventory')throw RangeError('craft material claim required')
   quantity=positive(r.outputPerLot,'craft output per lot')
   physical('industrialInventory',r.stock);physical('industrialInventory',r.buyerStock,{role:'buyer',owner:o.buyer})
  }else{
   if(inputClaims.length!==1||inputClaims[0].pool!=='food'||inputClaims[0].id!==r.stock||o.claims.filter(c=>c.pool==='capacity').reduce((n,c)=>Math.max(n,c.perLot),0)<inputClaims[0].perLot)throw RangeError('physical freight claim required')
   quantity=inputClaims[0].perLot
   physical('food',r.stock,{input:true,role:'cargo',owner:r.seller});physical('food',r.buyerStock,{role:'buyer',owner:o.buyer})
   if(typeof r.seller!=='string'||!snapshot.industrialInventory.has(r.seller)||isEscrow(r.seller)||r.seller===o.employer||r.seller===o.buyer||!o.operatingGoods)throw RangeError('funded cargo seller required')
   money.add(r.seller)
   // No shipment if there is no accepted delivery; no actual work is inferred.
   produced=sold
  }
  if(o.sector==='farm'||o.sector==='transport'){
   if(typeof r.transit!=='string'||!snapshot.inTransit.has(r.transit)||snapshot.inTransit.get(r.transit)!==0||transitAccounts.has(r.transit))throw RangeError('empty unique transit account required')
   transitAccounts.add(r.transit)
  }
  if(o.demandId!==undefined){
   const d=posting.demandDestinations?.get(o.demandId)
   if(!d||d.stock!==r.buyerStock||d.buyer!==o.buyer||d.pool!==(['farm','transport'].includes(o.sector)?'food':'industrialInventory')||o.demandUnitsPerLot!==quantity)throw RangeError('production recipe differs from reserved purchase demand')
  }
  validated.set(o.id,{r,quantity,produced,sold,input:inputClaims[0]})
 }
 // Seller money must be distinct from physical input/output even if registered late.
 for(const id of money)if(material.has(id)||physicalAccounts.has(JSON.stringify(['industrialInventory',id])))throw RangeError('cash overlaps physical goods')
 // Complete only matched lots that the physical recipe supports. Transport
 // jobs are conditional on an accepted delivery. No externally forged work map.
 const remaining=new Map([...validated].map(([id,v])=>[id,v.produced]))
 for(const c of matching.contracts){const n=Math.min(c.lots,remaining.get(c.orderId));completedLots.set(c.id,n);remaining.set(c.orderId,remaining.get(c.orderId)-n)}
 const payroll=planSectorPayroll(ledger,postingId,posting,capacity,cohorts,completedLots)
 const operations=[...payroll.operations],rows=[]
 const move=(from,to,n)=>{if(n)operations.push({kind:'moveIndustrialStock',from,to,amount:count(n,'payment or stock transfer')})}
 const flow=(source,produced,consumed)=>{if(produced||consumed)operations.push({kind:'industrialStockFlow',source,produced:count(produced,'output'),consumed:count(consumed,'input'),discarded:0})}
 const foodMove=(r,n)=>{if(n)operations.push({kind:'dispatchFood',from:r.stock,to:r.transit,amount:n},{kind:'deliverFood',from:r.transit,to:r.buyerStock,amount:n})}
 for(const o of posting.orders){
  const {r,quantity,produced,sold,input}=validated.get(o.id),out=count(quantity*produced,'produced or shipped quantity'),delivered=count(quantity*sold,'sold quantity')
  const expense=count(o.operatingGoods/o.lots*produced,'actual operating cost'),wages=count(o.wageGoods/o.lots*produced,'actual wages'),revenue=count(o.buyerGoods/o.lots*sold,'sales receipts'),refund=count(o.buyerGoods/o.lots*(produced-sold),'unsold buyer refund')
  if(o.sector==='farm'){if(out)operations.push({kind:'recordHarvest',source:r.stock,amount:out});foodMove(r,delivered)}
  else if(o.sector==='mine'){if(out)operations.push({kind:'extractResource',source:input.id,amount:out});flow(r.stock,out,0);move(r.stock,r.buyerStock,delivered)}
  else if(o.sector==='craft'){flow(input.id,0,count(input.perLot*produced,'craft material used'));flow(r.stock,out,0);move(r.stock,r.buyerStock,delivered)}
  else foodMove(r,delivered)
  // Operating goods are consumable supplies for production; freight allowance
  // buys the existing cargo from its owner. Physical ingredients are separate
  // opening inventory, not priced here: cash margin is not total economic profit.
  if(o.sector==='transport')move(sectorPayrollEscrow(o.id),r.seller,expense)
  else flow(sectorPayrollEscrow(o.id),0,expense)
  move(sectorBuyerEscrow(o.id),o.employer,revenue)
  move(sectorBuyerEscrow(o.id),o.buyer,refund)
  rows.push({id:o.id,sector:o.sector,matchedLots:matched.get(o.id),completedLots:produced,soldLots:sold,outputQuantity:out,deliveredQuantity:delivered,unsoldQuantity:out-delivered,wages,operatingExpense:expense,revenue,unsoldBuyerRefund:refund,cashMargin:operatingProfit(revenue,0,wages,expense,0)})
 }
 // Same ID as payroll-only path; all physical and financial changes atomically
 // validated by the ledger. Failure leaves both escrow and resources untouched.
 ledger.commit('sector-labor:'+postingId,operations)
 return {payroll,rows,operations,remainingResources:payroll.remainingResources}
}
