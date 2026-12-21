import {climateFoodLossLots} from './prototype-food-climate.mjs'
// Integrated 245: physically accounted merchant warehouses and paid public
// procurement. Persistent warehouse balances use the existing conserved food
// escrow/inTransit map, never the resident food stock. One site slot per tile;
// a merchant may own multiple geographically reachable slots. All price,
// storage and risk coefficients are provisional scenario assumptions.
import {count} from '../engine/src/models/numeric.mjs'
import {merchantAccountId} from './prototype-commodity-market.mjs'
import {treasuryId} from './prototype-public-finance.mjs'
import {informalTransportQuote} from './prototype-informal-commerce.mjs'
import {transportEffortWeight,transportEffortScale} from './prototype-food-commerce.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
export const warehouseStockId=id=>'merchant-warehouse:'+id
export const warehouseEntries=ids=>ids.map(id=>[warehouseStockId(id),0])
const settings={capacity:8000000,maxSitesPerMerchant:4,maxHops:4,leaseGoods:10,maintenanceGoods:2,paidLossRate:.1,unpaidLossRate:.3,markup:.1,governmentPremium:.2,cheapQuote:1,agreementTerm:5,reservationPremium:.05}
export const warehouseSettings=()=>({...settings})
const pair=(a,b)=>JSON.stringify([a,b].sort())
const newAnnual=(stock,cost)=>({openingStock:stock,openingCost:cost,spoilage:0,spoilageCost:0,maintenancePaid:0,leasePaid:0,purchased:0,purchaseCost:0,privateSold:0,publicSold:0,stockCostSold:0,revenue:0,freight:0,closingStock:stock,closingCost:cost})
export function createWarehouseMarket(world,ledger,ctx){
 if(!world.prototypeWarehouseProcurement)return null
 const {food,goods,operations,handling,remainingCapacity,usedCapacity,informalGate,reserveFor,predictedNeed,priceQuotes}=ctx
 const policy=world.prototypeWarehouseProcurement,year=world.year+1,by=new Map(world.tiles.map(t=>[t.id,t])),scale=goodsScale(world),base=world.prototypeFoodCommerce.maxKcalPerGoods
 const warehouses=new Map(),funds=new Map(),shipments=[],diagnostics={},equity=[],leases=[],maintenance=[],purchases=[],requests=[],premiums=[],calls=[],agreements=structuredClone(world.warehouseAgreements??[]),stock=new Map(ledger.inTransit)
 const hit=k=>diagnostics[k]=(diagnostics[k]??0)+1
 const account=id=>merchantAccountId(id),quote=id=>priceQuotes.get(id).foodQuote
 const fund=id=>{if(!funds.has(id)){const opening=count(goods.get(account(id)),'warehouse firm opening');funds.set(id,{ownerTileId:id,opening,equity:0,lease:0,maintenance:0,purchases:0,sales:0,freight:0,premiums:0,closing:opening})}return funds.get(id)}
 function move(from,to,n){
  if(!n||from===to)return
  count(n,'warehouse payment');const before=count(goods.get(from),'payment balance'),dest=count(goods.get(to),'payment destination')
  if(n>before)throw Error('unfunded warehouse payment')
  goods.set(from,before-n);goods.set(to,count(dest+n,'payment credit'));operations.push({kind:'moveIndustrialStock',from,to,amount:n})
 }
 const routeCache=new Map()
 function pathsFrom(id){
  if(routeCache.has(id))return routeCache.get(id)
  const paths=new Map([[id,[id]]]),q=[id]
  for(let i=0;i<q.length;i++){
   const a=by.get(q[i]),path=paths.get(a.id);if(path.length>policy.maxHops)continue
   for(const next of [...a.neighbors].sort()){
    const b=by.get(next);if(!b||paths.has(next)||informalGate(a,b).reason)continue
    paths.set(next,[...path,next]);q.push(next)
   }
  }
  routeCache.set(id,paths);return paths
 }
 function managed(w){
  const a=by.get(w.ownerTileId),b=by.get(w.siteId)
  return a&&b&&[a,b].every(t=>t.legalOwnerId===t.effectiveControllerId&&ledger.population.get(t.id)>0)&&pathsFrom(a.id).has(b.id)
 }
 function costOut(w,n){const amount=n===w.stock?w.bookCost:Math.floor(w.bookCost*n/w.stock);w.stock-=n;w.bookCost-=amount;stock.set(warehouseStockId(w.siteId),w.stock);return amount}
 const classifiedWarehouse=world.prototypeFoodClimate?new Map(world.prototypeFoodClassification.inTransit.map(r=>[r.id,r.kcal])):null
 const names=new Set()
 for(const prior of world.merchantWarehouses??[]){
  if(names.has(prior.siteId))throw Error('duplicate warehouse slot');names.add(prior.siteId)
  const w={...prior,annual:newAnnual(prior.stock,prior.bookCost)};warehouses.set(w.siteId,w)
  if(stock.get(warehouseStockId(w.siteId))!==w.stock)throw Error('warehouse opening inventory mismatch')
  const f=fund(w.ownerTileId),fee=managed(w)&&goods.get(account(w.ownerTileId))>=policy.maintenanceGoods?policy.maintenanceGoods:0
  if(fee){move(account(w.ownerTileId),'goods:'+w.siteId,fee);f.maintenance+=fee;w.annual.maintenancePaid=fee;maintenance.push({siteId:w.siteId,ownerTileId:w.ownerTileId,goods:fee})}
  const lots=classifiedWarehouse?climateFoodLossLots(classifiedWarehouse.get(warehouseStockId(w.siteId))??Array(6).fill(0),by.get(w.siteId).foodClimate,fee?.65:1.5):null
  const lost=lots?lots.reduce((a,b)=>a+b,0):Math.floor(w.stock*(fee?policy.paidLossRate:policy.unpaidLossRate))
  if(lost){w.annual.spoilageCost=costOut(w,lost);w.annual.spoilage=lost;operations.push({kind:'loseFoodInTransit',source:warehouseStockId(w.siteId),amount:lost,...(lots?{foodLots:lots}:{})})}
 }
 function routeCapacity(path){
  if(path.length===1)return Number.MAX_SAFE_INTEGER
  let cap=handling.routeLimit(path)
  for(let i=1;i<path.length;i++)cap=Math.min(cap,remainingCapacity(by.get(path[i-1]),by.get(path[i])))
  return cap
 }
 function freightQuote(path,n){
  return path.slice(0,-1).map((id,i)=>{
   const a=by.get(id),b=by.get(path[i+1]),rate=world.prototypeInformalTrade.transportRate*transportEffortWeight(world,a,b)/transportEffortScale(world)
   const q=informalTransportQuote(a,b,quote(a.id),quote(b.id),world.prototypeFoodCommerce.distanceKmScale,rate)
   return {tileId:id,goods:Math.ceil(q*scale*n/base)}
  })
 }
 function bid(w,path,n){
  const basis=n===w.stock?w.bookCost:Math.floor(w.bookCost*n/w.stock)
  const fee=freightQuote(path,n),freight=fee.reduce((v,r)=>v+r.goods,0)
  const price=Math.ceil(Math.max(basis,quote(w.siteId)*scale*n/base)*(1+policy.markup))+freight
  return {quantity:n,price,basis,freight,fees:fee}
 }
 // A consistent price per delivered quantity competes across independent
 // warehouses. Quote cap and cash cap are distinct. No contract on forecast
 // production; the physical stock and shared transport are both checked.
 function candidates(t,budget,ceiling,need){
  const paths=pathsFrom(t.id),out=[]
  for(const [id,reverse] of paths){
   const w=warehouses.get(id)
   if(!w?.stock||!managed(w))continue
   const path=[...reverse].reverse(),limit=Math.min(need,w.stock,routeCapacity(path))
   if(!limit){hit('capacity');continue}
   let lo=0,hi=limit
   while(lo<hi){const mid=lo+Math.ceil((hi-lo)/2);if(bid(w,path,mid).price<=budget)lo=mid;else hi=mid-1}
   if(!lo){hit('payment');continue}
   const b=bid(w,path,lo)
   if(b.price>Math.floor(ceiling*lo)){hit('margin');continue}
   out.push({w,path,...b})
  }
  return out.sort((a,b)=>a.price/a.quantity-b.price/b.quantity||a.path.length-b.path.length||a.w.siteId.localeCompare(b.w.siteId))
 }
 function deliver(c,t,kind,payers){
  const {w,path,quantity,price,freight,fees,basis}=c
  const owner=w.ownerTileId,from=warehouseStockId(w.siteId)
  if(quantity>w.stock||quantity>routeCapacity(path)||basis!==costOut(w,quantity))throw Error('unverified warehouse delivery')
  operations.push({kind:'deliverFood',from,to:t.id,amount:quantity});food.set(t.id,count(food.get(t.id)+quantity,'warehouse delivery'))
  if(path.length>1){handling.spend(path,quantity);for(let i=1;i<path.length;i++){const k=pair(path[i-1],path[i]);usedCapacity.set(k,(usedCapacity.get(k)??0)+quantity)}}
  const payments=payers(price,account(owner)),f=fund(owner)
  for(const part of fees)move(account(owner),'goods:'+part.tileId,part.goods)
  f.sales+=price;f.freight+=freight
  w.annual[kind==='public'?'publicSold':'privateSold']+=quantity;w.annual.stockCostSold+=basis;w.annual.revenue+=price;w.annual.freight+=freight
  const row={kind,year,warehouseId:from,ownerTileId:owner,donor:w.siteId,recipient:t.id,food:quantity,routeTileIds:path,payment:price,stockCost:basis,freight,freightReceipts:fees,profit:price-basis-freight,payments,...(c.agreementId?{agreementId:c.agreementId}:{})}
  shipments.push(row);hit(kind+'-delivered');return row
 }
 function availableBudget(members){return members.reduce((n,t)=>n+(goods.get(treasuryId(t.id))??0),0)}
 function publicPayer(rows,members,key){
  const contributors=[...members].sort((a,b)=>a.id.localeCompare(b.id))
  return (price,to)=>{
   const paid=[];let remaining=price
   for(const a of contributors){const q=Math.min(remaining,goods.get(treasuryId(a.id)));if(q){move(treasuryId(a.id),to,q);rows.get(a.id)[key]+=q;paid.push({tileId:a.id,goods:q});remaining-=q}if(!remaining)break}
   if(remaining)throw Error('procurement treasury deficit')
   return paid
  }
 }
 function procure(rows,groups){
  // Exercise paid next-year reservations first, at the fixed delivered
  // strike. Spoilage/blocked routes/insufficient treasury may prevent full
  // delivery. Unused yearly reservations are released after this window.
  for(const a of agreements){
   if(a.reservedYear!==year||!a.reservedQuantity)continue
   const w=warehouses.get(a.siteId),t=by.get(a.recipient),members=groups.get(a.authorityId)
   const reservedOpening=a.reservedQuantity
   const surviving=w&&w.annual.openingStock?Math.min(w.stock,Math.floor(reservedOpening*(w.annual.openingStock-w.annual.spoilage)/w.annual.openingStock)):0
   let delivered=0
   if(w&&t&&members&&rows.get(t.id).authorityId===a.authorityId&&w.ownerTileId===a.ownerTileId&&managed(w)){
    const reverse=pathsFrom(t.id).get(w.siteId),path=reverse?[...reverse].reverse():null
    if(path){
     const limit=Math.min(surviving,predictedNeed(t,reserveFor(t)),w.stock,routeCapacity(path)),budget=availableBudget(members)
     let lo=0,hi=limit
     while(lo<hi){const mid=lo+Math.ceil((hi-lo)/2);if(Math.ceil(a.strikePayment*mid/a.quantity)<=budget)lo=mid;else hi=mid-1}
     if(lo){
      const c=bid(w,path,lo);c.price=Math.ceil(a.strikePayment*lo/a.quantity)
      if(c.price+goods.get(account(w.ownerTileId))>=c.freight){
       const d=deliver({...c,w,path,agreementId:a.id},t,'public',publicPayer(rows,members,'procurementPaid'))
       rows.get(t.id).procurementFood+=d.food;delivered=d.food
      }
     }
    }
   }
   calls.push({agreementId:a.id,year,reservedOpening,surviving,delivered})
   a.reservedQuantity=0;a.reservedYear=null
  }
  // Active and controlled sovereigns commission domestic support. Funds are
  // paid directly after delivery. Ordinary grants see the residual need.
  for(const members of groups.values()){
   const budget=()=>availableBudget(members)
   const recipients=[...members].filter(t=>rows.get(t.id).foodRequest>0).sort((a,b)=>predictedNeed(b,reserveFor(b))-predictedNeed(a,reserveFor(a))||a.id.localeCompare(b.id))
   for(const t of recipients){
    const requested=rows.get(t.id).foodRequest,r={recipient:t.id,authorityId:rows.get(t.id).authorityId,requested,delivered:rows.get(t.id).procurementFood,paid:shipments.filter(d=>d.kind==='public'&&d.recipient===t.id).reduce((n,d)=>n+d.payment,0)}
    requests.push(r)
    while(predictedNeed(t,reserveFor(t))>0&&budget()>0){
     const c=candidates(t,budget(),quote(t.id)*scale/base*(1+policy.governmentPremium),predictedNeed(t,reserveFor(t)))[0]
     if(!c){hit('public-no-offer');break}
     const shipment=deliver(c,t,'public',publicPayer(rows,members,'procurementPaid'))
     rows.get(t.id).procurementFood+=shipment.food;r.delivered+=shipment.food;r.paid+=shipment.payment
    }
    if(!budget()&&r.delivered<requested)hit('public-no-budget')
   }
  }
 }
 // Standing five-year option framework: annual premium buys a claim over
 // physically segregated closing stock for the next year, not future
 // harvest. No premium/claim if the treasury or actual reserve is lacking.
 function reserveNext(publicPlan){
  if(!publicPlan)return
  const {rows,groups}=publicPlan,held=new Map(),keys=new Set()
  const key=a=>JSON.stringify([a.siteId,a.recipient,a.authorityId])
  const attempt=a=>{
   const w=warehouses.get(a.siteId),t=by.get(a.recipient),members=groups.get(a.authorityId)
   if(!w||!t||!members||rows.get(t.id).authorityId!==a.authorityId||!managed(w)||!pathsFrom(t.id).has(w.siteId)||world.year+2>a.endYear)return false
   const stockAvailable=Math.max(0,w.stock-(held.get(w.siteId)??0)),budget=availableBudget(members)
   let lo=0,hi=Math.min(stockAvailable,a.quantity)
   while(lo<hi){const mid=lo+Math.ceil((hi-lo)/2);if(Math.ceil(a.strikePayment*mid/a.quantity*policy.reservationPremium)<=budget)lo=mid;else hi=mid-1}
   if(!lo)return false
   const premium=Math.ceil(a.strikePayment*lo/a.quantity*policy.reservationPremium),payments=publicPayer(rows,members,'reservationPaid')(premium,account(a.ownerTileId))
   fund(a.ownerTileId).premiums+=premium;held.set(w.siteId,(held.get(w.siteId)??0)+lo)
   a.reservedQuantity=lo;a.reservedYear=year+1;premiums.push({agreementId:a.id,year,reservedYear:year+1,siteId:a.siteId,ownerTileId:a.ownerTileId,quantity:lo,premium,payments})
   return true
  }
  for(const a of agreements){
   a.status=year>=a.endYear?'expired':'active'
   if(year<a.endYear){keys.add(key(a));attempt(a)}
  }
  for(const d of shipments.filter(s=>s.kind==='public'&&!s.agreementId)){
   const authorityId=rows.get(d.recipient).authorityId,a={id:'warehouse-option:'+JSON.stringify([year,d.donor,d.recipient,authorityId]),siteId:d.donor,recipient:d.recipient,authorityId,ownerTileId:d.ownerTileId,formedYear:year,startYear:year+1,endYear:year+policy.agreementTerm,quantity:d.food,strikePayment:d.payment,reservedQuantity:0,reservedYear:null,status:'active'}
   if(keys.has(key(a)))continue
   if(attempt(a)){agreements.push(a);keys.add(key(a))}
  }
  // Existing fiscal closure was calculated before the new premium.
  for(const t of world.tiles)rows.get(t.id).treasuryClosing=goods.get(treasuryId(t.id))
 }
 function releasePrivate(){
  for(const t of world.tiles){
   let need=predictedNeed(t,reserveFor(t)),balance=goods.get('goods:'+t.id)
   while(need&&balance){
    const c=candidates(t,balance,quote(t.id)*scale/base,need)[0]
    if(!c)break
    deliver(c,t,'private',(price,to)=>{move('goods:'+t.id,to,price);return [{tileId:t.id,goods:price}]})
    need=predictedNeed(t,reserveFor(t));balance=goods.get('goods:'+t.id)
   }
  }
 }
 const countSites=new Map()
 for(const w of warehouses.values())countSites.set(w.ownerTileId,(countSites.get(w.ownerTileId)??0)+1)
 function restock(){
  // Preserve a full local annual food reserve and buy only cheap physical
  // surplus with actual merchant funds. Forecast distress signals future
  // demand, but newly purchased stock cannot be sold until next year.
  for(const t of world.tiles){
   const id=t.id,surplus=Math.max(0,food.get(id)-reserveFor(t))
   if(!surplus||quote(id)>policy.cheapQuote){hit('restock-no-cheap-surplus');continue}
   const paths=pathsFrom(id),market=[...paths.keys()].some(b=>b!==id&&quote(b)>quote(id)*(1+policy.markup)&&predictedNeed(by.get(b),reserveFor(by.get(b)))>0)
   if(!market){hit('restock-no-demand-signal');continue}
   let w=warehouses.get(id)
   if(!w){
    // One leased slot per tile. A connected existing firm can open others;
    // first local merchant can be capitalized by a voluntary household
    // contribution out of excess cash in a food-secure region.
    let owner=[...paths.keys()].filter(a=>goods.get(account(a))>policy.leaseGoods+policy.maintenanceGoods+1&&(countSites.get(a)??0)<policy.maxSitesPerMerchant).sort((a,b)=>Number(b===id)-Number(a===id)||goods.get(account(b))-goods.get(account(a))||a.localeCompare(b))[0]
    if(!owner&&(countSites.get(id)??0)<policy.maxSitesPerMerchant){
     const contribution=Math.min(Math.floor(scale/2),Math.floor(Math.max(0,goods.get('goods:'+id)-scale)*.1))
     if(contribution>policy.leaseGoods+policy.maintenanceGoods){fund(id).equity+=contribution;move('goods:'+id,account(id),contribution);equity.push({ownerTileId:id,goods:contribution});owner=id}
    }
    if(!owner){hit('restock-no-capital');continue}
    fund(owner).lease+=policy.leaseGoods;move(account(owner),'goods:'+id,policy.leaseGoods);leases.push({siteId:id,ownerTileId:owner,goods:policy.leaseGoods})
    w={siteId:id,ownerTileId:owner,openedYear:year,capacity:policy.capacity,stock:0,bookCost:0,annual:newAnnual(0,0)}
    w.annual.leasePaid=policy.leaseGoods;warehouses.set(id,w);countSites.set(owner,(countSites.get(owner)??0)+1)
   }
   if(!managed(w)){hit('restock-route');continue}
   const owner=w.ownerTileId,cash=Math.max(0,goods.get(account(owner))-policy.maintenanceGoods),unit=quote(id)*scale/base
   let n=Math.min(surplus,w.capacity-w.stock,Math.floor(cash/unit))
   if(n<=0)continue
   const cost=Math.ceil(n*unit)
   if(cost>cash)throw Error('warehouse purchase exceeds cash')
   move(account(owner),'goods:'+id,cost);fund(owner).purchases+=cost;food.set(id,food.get(id)-n);stock.set(warehouseStockId(id),w.stock+n)
   operations.push({kind:'dispatchFood',from:id,to:warehouseStockId(id),amount:n});w.stock+=n;w.bookCost+=cost;w.annual.purchased+=n;w.annual.purchaseCost+=cost;purchases.push({siteId:id,ownerTileId:owner,food:n,payment:cost});hit('restocked')
  }
 }
 function finish(){
  for(const w of warehouses.values()){w.annual.closingStock=w.stock;w.annual.closingCost=w.bookCost}
  for(const f of funds.values())f.closing=goods.get(account(f.ownerTileId))
  return {year,warehouses:[...warehouses.values()],funds:[...funds.values()],shipments,diagnostics,equity,leases,maintenance,purchases,requests,agreements,premiums,calls}
 }
 return {procure,releasePrivate,restock,reserveNext,finish}
}
export function applyWarehouseMarket(world,plan){
 if(!plan)return
 world.merchantWarehouses=plan.warehouses;world.warehouseAgreements=plan.agreements;world.warehouseEvidence=plan
}
export function validateWarehouseMarket(world,snapshot){
 if(!world.prototypeWarehouseProcurement)return
 for(const k of Object.keys(settings))if(world.prototypeWarehouseProcurement[k]!==settings[k])throw Error('warehouse policy mismatch')
 const tiles=new Map(world.tiles.map(t=>[t.id,t])),warehouse=new Map(),funds=new Map(),bySite=new Map(),byOwner=new Map(),publicPaid=new Map(),publicFood=new Map()
 const add=(m,id,k,n)=>{const r=m.get(id)??{};r[k]=count((r[k]??0)+count(n,k),k);m.set(id,r)}
 const reservationPaid=new Map(),held=new Map(),agreementById=new Map(),agreementKeys=new Set()
 const e=world.warehouseEvidence
 if(world.year&&(!e||e.year!==world.year))throw Error('missing warehouse evidence')
 if(e&&JSON.stringify(e.warehouses)!==JSON.stringify(world.merchantWarehouses))throw Error('warehouse state mismatch')
 for(const w of world.merchantWarehouses??[]){
  if(warehouse.has(w.siteId)||!tiles.has(w.siteId)||!tiles.has(w.ownerTileId)||w.capacity!==settings.capacity||!count(w.openedYear,'warehouse year')||w.openedYear>world.year||count(w.stock,'warehouse stock')>w.capacity||w.stock!==snapshot.inTransit.get(warehouseStockId(w.siteId))||!w.stock&&w.bookCost)throw Error('warehouse stock mismatch')
  const a=w.annual;for(const k of Object.keys(newAnnual(0,0)))count(a[k],k)
  if(a.openingStock-a.spoilage+a.purchased-a.privateSold-a.publicSold!==w.stock||a.openingCost-a.spoilageCost+a.purchaseCost-a.stockCostSold!==w.bookCost||a.closingStock!==w.stock||a.closingCost!==w.bookCost)throw Error('warehouse inventory reconciliation')
  warehouse.set(w.siteId,w)
 }
 for(const t of world.tiles)if(!warehouse.has(t.id)&&snapshot.inTransit.get(warehouseStockId(t.id))!==0)throw Error('unowned warehouse inventory')
 if(!e)return
 for(const v of e.purchases){add(bySite,v.siteId,'purchased',v.food);add(bySite,v.siteId,'purchaseCost',v.payment);add(byOwner,v.ownerTileId,'purchases',v.payment)}
 for(const v of e.equity)add(byOwner,v.ownerTileId,'equity',v.goods)
 for(const k of ['leases','maintenance'])for(const v of e[k]){add(bySite,v.siteId,k==='leases'?'leasePaid':'maintenancePaid',v.goods);add(byOwner,v.ownerTileId,k==='leases'?'lease':'maintenance',v.goods)}
 for(const d of e.shipments){
  const w=warehouse.get(d.donor),r=d.routeTileIds
  if(!w||d.ownerTileId!==w.ownerTileId||d.warehouseId!==warehouseStockId(w.siteId)||!tiles.has(d.recipient)||!['public','private'].includes(d.kind)||d.year!==world.year||!count(d.food,'warehouse shipment')||!count(d.payment,'warehouse revenue')||!Array.isArray(r)||r[0]!==d.donor||r.at(-1)!==d.recipient||r.length>settings.maxHops+1||new Set(r).size!==r.length||r.some((id,i)=>!tiles.has(id)||i>0&&(!tiles.get(id).neighbors.includes(r[i-1])||!tiles.get(r[i-1]).neighbors.includes(id)))||d.payment!==d.payments.reduce((n,v)=>n+count(v.goods,'payment'),0)||d.freight!==d.freightReceipts.reduce((n,v)=>n+count(v.goods,'freight'),0)||d.profit!==d.payment-d.stockCost-d.freight||d.profit<0&&!d.agreementId)throw Error('warehouse shipment reconciliation')
  add(bySite,d.donor,d.kind==='public'?'publicSold':'privateSold',d.food);add(bySite,d.donor,'stockCostSold',d.stockCost);add(bySite,d.donor,'revenue',d.payment);add(bySite,d.donor,'freight',d.freight);add(byOwner,d.ownerTileId,'sales',d.payment);add(byOwner,d.ownerTileId,'freight',d.freight)
  if(d.kind==='public'){for(const p of d.payments)add(publicPaid,p.tileId,'paid',p.goods);add(publicFood,d.recipient,'food',d.food)}
 }
 const requestIds=new Set()
 for(const r of e.requests){
  const d=e.shipments.filter(x=>x.kind==='public'&&x.recipient===r.recipient)
  if(requestIds.has(r.recipient)||!tiles.has(r.recipient)||r.authorityId!==tiles.get(r.recipient).publicFinanceEvidence?.authorityId||!count(r.requested,'public request')||count(r.delivered,'public delivery')>r.requested||r.delivered!==d.reduce((n,x)=>n+x.food,0)||r.paid!==d.reduce((n,x)=>n+x.payment,0))throw Error('public procurement request mismatch')
  requestIds.add(r.recipient)
 }
 for(const d of e.shipments)if(d.kind==='public'&&!requestIds.has(d.recipient))throw Error('missing public purchase request')
 for(const w of warehouse.values())for(const k of ['purchased','purchaseCost','leasePaid','maintenancePaid','privateSold','publicSold','stockCostSold','revenue','freight'])if(w.annual[k]!==(bySite.get(w.siteId)?.[k]??0))throw Error('warehouse activity mismatch')
 if(JSON.stringify(e.agreements??[])!==JSON.stringify(world.warehouseAgreements??[]))throw Error('warehouse agreement state mismatch')
 for(const a of e.agreements??[]){
  const w=warehouse.get(a.siteId),key=JSON.stringify([a.siteId,a.recipient,a.authorityId])
  if(agreementById.has(a.id)||!w||w.ownerTileId!==a.ownerTileId||!tiles.has(a.recipient)||!a.authorityId||!count(a.quantity,'option quantity')||!count(a.strikePayment,'option strike')||!count(a.formedYear,'option year')||a.formedYear>world.year||a.startYear!==a.formedYear+1||a.endYear!==a.formedYear+settings.agreementTerm||a.status!==(world.year>=a.endYear?'expired':'active')||count(a.reservedQuantity,'option reserve')>a.quantity||(a.reservedQuantity?a.reservedYear!==world.year+1||a.reservedYear>a.endYear:a.reservedYear!==null))throw Error('invalid warehouse agreement')
  if(a.status==='active'){if(agreementKeys.has(key))throw Error('duplicate warehouse agreement');agreementKeys.add(key)}
  held.set(a.siteId,(held.get(a.siteId)??0)+a.reservedQuantity);agreementById.set(a.id,a)
 }
 for(const [id,n] of held)if(n>warehouse.get(id).stock)throw Error('over-reserved warehouse')
 const premiumIds=new Set()
 for(const p of e.premiums??[]){
  const a=agreementById.get(p.agreementId)
  if(!a||premiumIds.has(a.id)||p.year!==world.year||p.reservedYear!==a.reservedYear||p.siteId!==a.siteId||p.ownerTileId!==a.ownerTileId||p.quantity!==a.reservedQuantity||p.premium!==Math.ceil(a.strikePayment*p.quantity/a.quantity*settings.reservationPremium)||p.premium!==p.payments.reduce((n,v)=>n+count(v.goods,'premium'),0))throw Error('invalid reservation premium')
  premiumIds.add(a.id);add(byOwner,a.ownerTileId,'premiums',p.premium);for(const v of p.payments)add(reservationPaid,v.tileId,'paid',v.goods)
 }
 for(const a of agreementById.values())if(a.reservedQuantity&&!premiumIds.has(a.id))throw Error('unfunded reservation')
 const callIds=new Set()
 for(const c of e.calls??[]){
  const a=agreementById.get(c.agreementId),d=e.shipments.find(v=>v.agreementId===c.agreementId)
  if(!a||callIds.has(a.id)||c.year!==world.year||c.year<a.startYear||c.year>a.endYear||!count(c.reservedOpening,'opening reservation')||c.reservedOpening>a.quantity||count(c.surviving,'surviving reservation')>c.reservedOpening||count(c.delivered,'option delivery')>c.surviving||c.delivered!==(d?.food??0)||d&&(d.donor!==a.siteId||d.recipient!==a.recipient||d.payment!==Math.ceil(a.strikePayment*d.food/a.quantity)))throw Error('invalid reservation call')
  callIds.add(a.id)
 }
 for(const d of e.shipments)if(d.agreementId&&!callIds.has(d.agreementId))throw Error('unverified option delivery')
 for(const f of e.funds){
  if(funds.has(f.ownerTileId)||!tiles.has(f.ownerTileId))throw Error('duplicate warehouse firm evidence')
  for(const k of ['opening','equity','lease','maintenance','purchases','sales','freight','premiums','closing'])count(f[k],k)
  if(f.opening+f.equity-f.lease-f.maintenance-f.purchases+f.sales-f.freight+f.premiums!==f.closing||f.closing!==(tiles.get(f.ownerTileId).jobLotFinance?.merchantOpening??tiles.get(f.ownerTileId).tradeProductEvidence?.merchantOpening))throw Error('warehouse firm balance mismatch')
  for(const k of ['equity','lease','maintenance','purchases','sales','freight','premiums'])if(f[k]!==(byOwner.get(f.ownerTileId)?.[k]??0))throw Error('warehouse firm transaction mismatch')
  funds.set(f.ownerTileId,f)
 }
 for(const t of tiles.values())if((t.publicFinanceEvidence?.reservationPaid??0)!==(reservationPaid.get(t.id)?.paid??0)||(t.publicFinanceEvidence?.procurementPaid??0)!==(publicPaid.get(t.id)?.paid??0)||(t.publicFinanceEvidence?.procurementFood??0)!==(publicFood.get(t.id)?.food??0))throw Error('public procurement fiscal mismatch')
}
