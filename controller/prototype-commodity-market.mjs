// Integrated 242: product-specific physical stocks, paid spot sales and paired
// 10-year forward orders. Reuses the annual conservation ledger, SM04 landed
// trade margin, SM05 reciprocal routes and the shared household labor budget.
// All suitability, demand, productivity and cargo coefficients are provisional.
import {count,fraction} from '../engine/src/models/numeric.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {commerceDistanceKm} from './prototype-food-commerce.mjs'
import {createInformalTradeGate} from './prototype-informal-commerce.mjs'
import {householdFoodReserve,takeLocalLabor} from './prototype-household-economy.mjs'
import {goodsScale} from './prototype-goods-units.mjs'

export const tradeProducts=Object.freeze({wool:{base:12},spice:{base:20},dye:{base:16}})
const products=Object.keys(tradeProducts)
export const merchantAccountId=id=>'merchant-capital:'+id
export const productStockId=(id,product)=>'trade-product:'+product+':'+id
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x))
const baseFor=p=>tradeProducts[p].base
// Independent suitability indices, NOT actual species ranges or herds.
export function tradeProductSuitability({annualTemperatureC:t,annualPrecipitationMm:r}){
 if(!Number.isFinite(t)||!Number.isFinite(r)||r<0)throw RangeError('product climate')
 return {wool:clamp(1-Math.abs(t-12)/28)*clamp(r/250)*clamp(1-(Math.max(0,r-800)/2000)),spice:clamp(1-Math.abs(t-27)/18)*clamp(r/1000),dye:clamp(1-Math.abs(t-20)/25)*clamp(r/500)}
}
export function initializeCommodityMarket(world,runtime){
 world.prototypeCommodityMarket={term:10,peoplePerLot:20,lotsPerWorker:8,cargoLotsPerWorker:30,maxHops:3}
 world.tradeContracts=[]
 for(const t of world.tiles)t.tradeProductSuitability=tradeProductSuitability(runtime.tile(t.id).climate)
}
export const productInventoryEntries=(ids,merchant=false)=>ids.flatMap(id=>[...products.map(p=>[productStockId(id,p),0]),...(merchant?[[merchantAccountId(id),0]]:[])])
const pair=(a,b)=>JSON.stringify([a,b].sort())
const contractKey=(p,path)=>JSON.stringify([p,path[0],path.at(-1)])
function pathsTo(buyer,links,maxHops){
 const seen=new Set([buyer]),queue=[[buyer]],paths=[]
 for(let i=0;i<queue.length;i++){
  const p=queue[i];if(p.length>maxHops)continue
  for(const n of links.get(p[0])??[]){if(seen.has(n))continue;seen.add(n);const path=[n,...p];queue.push(path);paths.push(path)}
 }
 return paths
}
export function commodityQuote(product,suitability,stock,demand,prior){
 fraction(suitability,'suitability');count(stock,'product stock');count(demand,'product demand')
 const shortage=prior?.demand?clamp((prior.demand-prior.consumed)/prior.demand):.5
 const target=baseFor(product)*(1+2*(1-suitability)+shortage)/(1+stock/Math.max(1,demand))
 return Math.max(1,Math.round(clamp(prior?.quote?prior.quote*.6+target*.4:target,baseFor(product)*.5,baseFor(product)*5)))
}
function availableYield(t,p,policy){return Math.floor(t.tradeProductSuitability[p]*policy.lotsPerWorker)}
function safeAdd(a,b){return count(a+b,'commodity total')}
function blankRow(t,p,snapshot,policy){
 const openingStock=snapshot.industrialInventory.get(productStockId(t.id,p)),demand=Math.floor(snapshot.population.get(t.id)/policy.peoplePerLot)
 return {openingStock,demand,quote:commodityQuote(p,t.tradeProductSuitability[p],openingStock,demand,t.tradeProductEvidence?.products[p]),produced:0,bought:0,sold:0,consumed:0,closingStock:openingStock,productionWorkers:0,paid:0,sourceReceipts:0,forwardSupply:0,forwardDemand:0}
}
export function planCommodityMarket(world,snapshot,{labor,food,priceQuotes,dailyEnergy}){
 const policy=world.prototypeCommodityMarket
 if(!policy)return {operations:[],next:snapshot,rows:new Map(),contracts:[],shipments:[]}
 const by=new Map(world.tiles.map(t=>[t.id,t])),stock=new Map(snapshot.industrialInventory),rows=new Map(),budget=new Map(),links=new Map(),operations=[],shipments=[]
 const nextYear=world.year+1,scale=goodsScale(world),baseLot=world.prototypeFoodCommerce.maxKcalPerGoods
 const physical=world.prototypeTransportLinks===undefined?null:new Map(world.prototypeTransportLinks.map(x=>[x.id,x.capacity]))
 const gate=createInformalTradeGate(world,snapshot,physical)
 const move=(from,to,n)=>{if(!n||from===to)return;stock.set(from,count(stock.get(from)-n,'product transfer source'));stock.set(to,safeAdd(stock.get(to),n));operations.push({kind:'moveIndustrialStock',from,to,amount:n})}
 const flow=(id,produced,consumed)=>{if(!produced&&!consumed)return;stock.set(id,count(stock.get(id)+produced-consumed,'product flow'));operations.push({kind:'industrialStockFlow',source:id,produced,consumed,discarded:0})}
 for(const t of world.tiles){
  const id=t.id,pop=snapshot.population.get(id),f=food.get(id),quote=priceQuotes.get(id).foodQuote
  const reserve=householdFoodReserve({population:pop,food:snapshot.food.get(id),harvest:f.harvest,openingPopulation:f.openingPopulation,dailyEnergy,forecastShare:world.prototypeFoodCommerce.forecastShare,quote,baseLot,scale})
  const cash=stock.get('goods:'+id)
  budget.set(id,f.unmet?0:Math.max(0,cash-reserve))
  rows.set(id,{year:nextYear,openingGoods:cash,...(world.prototypePublicFinance?{merchantOpening:count(stock.get(merchantAccountId(id)),"merchant balance"),merchantWages:0,merchantClosing:0}:{}),foodReserve:reserve,foodUnmet:f.unmet,freightReceipts:0,merchantMargin:0,transportWorkers:0,products:Object.fromEntries(products.map(p=>[p,blankRow(t,p,snapshot,policy)]))})
  links.set(id,t.neighbors.filter(n=>{const b=by.get(n);return b&&(!physical||physical.get(pair(id,n))>0)&&!gate(t,b).reason}).sort())
 }
 const r=(id,p)=>rows.get(id).products[p],inventory=(id,p)=>stock.get(productStockId(id,p))
 const ask=(id,p)=>Math.max(1,Math.min(r(id,p).quote,Math.ceil(baseFor(p)/Math.max(.25,by.get(id).tradeProductSuitability[p]))))
 const freight=path=>path.slice(0,-1).map((id,i)=>({id,fee:Math.max(1,Math.ceil(2*(1+commerceDistanceKm(by.get(id),by.get(path[i+1]))/100)*(by.get(id).corridorTerrainDifficulty??1)/(.5+(by.get(id).infrastructureCondition??.5))))}))
 const cargoWorkers=(q)=>Math.ceil(q/policy.cargoLotsPerWorker)
 const validPath=path=>path.length>=2&&path.length<=policy.maxHops+1&&new Set(path).size===path.length&&path.slice(0,-1).every((id,i)=>links.get(id)?.includes(path[i+1]))
 function produce(id,p,q){
  if(!q)return
  const n=Math.ceil(q/availableYield(by.get(id),p,policy))
  takeLocalLabor(labor.get(id),'commodityProduction',n);flow(productStockId(id,p),q,0)
  const e=r(id,p);e.produced=safeAdd(e.produced,q);e.productionWorkers=safeAdd(e.productionWorkers,n)
 }
 function deliver({product:p,path,quantity,buyPrice,sellPrice,contractId=null}){
  const source=path[0],buyer=path.at(-1),mid=path[Math.floor(path.length/2)]
  if(!validPath(path))return {delivered:0,reason:'route'}
  const fees=freight(path),fee=fees.reduce((n,v)=>n+v.fee,0),margin=sellPrice-buyPrice-fee
  if(margin<0||path.length===2&&margin!==0)return {delivered:0,reason:'margin'}
  const yieldPerWorker=availableYield(by.get(source),p,policy),existing=inventory(source,p)
  const funded=Math.min(budget.get(buyer),stock.get('goods:'+buyer)),limit=Math.min(quantity,Math.floor(funded/sellPrice))
  if(!limit)return {delivered:0,reason:'payment'}
  const feasible=q=>{
   const extra=Math.max(0,q-existing),work=cargoWorkers(q)
   if(extra&&(!yieldPerWorker||Math.ceil(extra/yieldPerWorker)+work>labor.get(source).remaining))return false
   return path.every(id=>work<=labor.get(id).remaining)
  }
  let lo=0,hi=limit;while(lo<hi){const m=lo+Math.ceil((hi-lo)/2);if(feasible(m))lo=m;else hi=m-1}
  const q=lo;if(!q)return {delivered:0,reason:'labor-or-stock'}
  produce(source,p,Math.max(0,q-existing))
  for(const id of path){const n=cargoWorkers(q);takeLocalLabor(labor.get(id),'commodityTransport',n);rows.get(id).transportWorkers+=n}
  for(let i=1;i<path.length;i++)move(productStockId(path[i-1],p),productStockId(path[i],p),q)
  const from='goods:'+buyer,pay=sellPrice*q
  move(from,'goods:'+source,buyPrice*q);r(source,p).sourceReceipts+=buyPrice*q
  for(const f of fees){move(from,'goods:'+f.id,f.fee*q);rows.get(f.id).freightReceipts+=f.fee*q}
  if(margin){move(from,world.prototypePublicFinance?merchantAccountId(mid):'goods:'+mid,margin*q);rows.get(mid).merchantMargin+=margin*q}
  budget.set(buyer,budget.get(buyer)-pay)
  r(source,p).sold+=q;r(buyer,p).bought+=q;r(buyer,p).paid+=pay
  shipments.push({product:p,path:[...path],quantity:q,buyPrice,sellPrice,freight:fees,merchantMargin:margin*q,contractId})
  return {delivered:q,reason:q===quantity?'fulfilled':q<limit?'labor-or-stock':'payment'}
 }
 const contracts=structuredClone(world.tradeContracts),active=new Set()
 // Fixed-price, fixed annual quantity forward orders due first. No inventory
 // or payment is booked on signature, and never backfill a missed year.
 for(const c of contracts){
  if(nextYear<c.startYear||nextYear>c.endYear)continue
  active.add(contractKey(c.product,c.path))
  const result=deliver({...c,contractId:c.id})
  c.last={year:nextYear,due:c.quantity,...result};c.lifetimeDue=safeAdd(c.lifetimeDue,c.quantity);c.lifetimeDelivered=safeAdd(c.lifetimeDelivered,result.delivered)
  c.status=nextYear===c.endYear?'expired':'active'
 }
 // Local use of existing inventory and climate-suited self-production.
 function consume(id,p){const e=r(id,p),q=Math.min(e.demand-e.consumed,inventory(id,p));flow(productStockId(id,p),0,q);e.consumed+=q}
 for(const t of world.tiles)for(const p of products){
  const id=t.id;consume(id,p)
  if(t.tradeProductSuitability[p]<.65||food.get(id).unmet)continue
  const rate=availableYield(t,p,policy),q=Math.min(r(id,p).demand-r(id,p).consumed,rate*labor.get(id).remaining)
  produce(id,p,q);consume(id,p)
 }
 // Bounded recipient-rooted discovery. An actual profitable spot shipment
 // demonstrates a route and finances a paired buy/sell contract from next year.
 for(const t of world.tiles){
  const buyer=t.id
  if(!budget.get(buyer)||!labor.get(buyer).remaining)continue
  const paths=pathsTo(buyer,links,policy.maxHops)
  for(const p of products){
   const candidates=[]
   if(r(buyer,p).demand<=r(buyer,p).consumed)continue
   for(const path of paths){
    const source=path[0],rate=availableYield(by.get(source),p,policy)
    if(!labor.get(source).remaining||!rate&&!inventory(source,p))continue
    const buyPrice=ask(source,p),cost=buyPrice+freight(path).reduce((n,f)=>n+f.fee,0),bid=r(buyer,p).quote
    if(cost>bid||path.length>2&&cost===bid)continue
    candidates.push({path,buyPrice,sellPrice:path.length===2?cost:bid,cost})
   }
   candidates.sort((a,b)=>a.cost-b.cost||a.path.length-b.path.length||JSON.stringify(a.path).localeCompare(JSON.stringify(b.path)))
   for(const c of candidates){
    const quantity=r(buyer,p).demand-r(buyer,p).consumed
    if(!quantity||!budget.get(buyer))break
    const result=deliver({product:p,...c,quantity});if(!result.delivered)continue
    consume(buyer,p)
    const key=contractKey(p,c.path)
    if(c.path.length>2&&!active.has(key)){
     const id='forward:'+nextYear+':'+JSON.stringify([p,c.path])
     // One paired commitment: seller-to-broker and broker-to-buyer at fixed
     // prices, same quantity and delivery date. No separate duplicate stock.
     contracts.push({id,product:p,path:c.path,quantity:result.delivered,buyPrice:c.buyPrice,sellPrice:c.sellPrice,signedYear:nextYear,startYear:nextYear+1,endYear:nextYear+policy.term,status:'active',lifetimeDue:0,lifetimeDelivered:0,last:null})
     active.add(key)
    }
   }
  }
 }
 for(const c of contracts)if(c.startYear<=nextYear+1&&c.endYear>=nextYear+1){
  r(c.path[0],c.product).forwardSupply+=c.quantity;r(c.path.at(-1),c.product).forwardDemand+=c.quantity
 }
 for(const [id,e] of rows){
  for(const p of products)e.products[p].closingStock=inventory(id,p)
  if(world.prototypePublicFinance){
   // Actual current-year merchant work earns wages in material settlement.
   // Top up local food purchasing power first, then pay for actual work
   // up to the local food-equivalent wage. Retain the residual as capital.
   const account=merchantAccountId(id),home='goods:'+id
   const foodGap=Math.max(0,e.foodReserve-stock.get(home))
   const workerFoodCost=Math.ceil(e.transportWorkers*dailyEnergy*360*priceQuotes.get(id).foodQuote*scale/baseLot)
   const wage=e.transportWorkers?Math.min(stock.get(account),Math.max(workerFoodCost,foodGap)):0
   move(account,home,wage);e.merchantWages=wage;e.merchantClosing=stock.get(account)
  }
 }
 const ledger=new ConservationLedger(snapshot)
 if(operations.length)ledger.commit('products:'+world.year,operations)
 return {operations,next:ledger.snapshot(),rows,contracts,shipments}
}
export function applyCommodityMarket(world,plan){
 if(!world.prototypeCommodityMarket)return
 world.tradeContracts=plan.contracts;world.tradeProductShipments=plan.shipments
 for(const t of world.tiles)t.tradeProductEvidence=plan.rows.get(t.id)
}
export function validateCommodityMarket(world,snapshot){
 if(!world.prototypeCommodityMarket)return
 const policy=world.prototypeCommodityMarket
 if(!world.prototypeHouseholdEconomy||!world.prototypeInformalTrade||policy.term!==10||policy.peoplePerLot!==20||policy.lotsPerWorker!==8||policy.cargoLotsPerWorker!==30||policy.maxHops!==3)throw RangeError('commodity market policy')
 const ids=new Map(world.tiles.map(t=>[t.id,t])),keys=new Set(),active=new Set(),contractById=new Map(),future=new Map()
 for(const c of world.tradeContracts){
  if(typeof c.id!=='string'||keys.has(c.id)||!products.includes(c.product)||!Array.isArray(c.path)||c.path.length<3||c.path.length>policy.maxHops+1||new Set(c.path).size!==c.path.length||c.path.some(id=>!ids.has(id))||!count(c.quantity,'contract quantity')||!count(c.buyPrice,'contract buy')||count(c.sellPrice,'contract sell')<=c.buyPrice||!count(c.signedYear,'signed year')||c.startYear!==c.signedYear+1||c.endYear!==c.signedYear+policy.term||c.signedYear>world.year||c.status!==(world.year>=c.endYear?'expired':'active'))throw RangeError('invalid commodity contract')
  keys.add(c.id);contractById.set(c.id,c)
  if(c.startYear<=world.year+1&&c.endYear>=world.year+1){
   for(const [id,k] of [[c.path[0],'forwardSupply'],[c.path.at(-1),'forwardDemand']]){const key=JSON.stringify([id,c.product,k]);future.set(key,(future.get(key)??0)+c.quantity)}
  }
  const key=contractKey(c.product,c.path);if(c.status==='active'){if(active.has(key))throw RangeError('duplicate forward contract');active.add(key)}
  const years=Math.min(policy.term,world.year-c.signedYear)
  if(c.lifetimeDue!==years*c.quantity||count(c.lifetimeDelivered,'contract deliveries')>c.lifetimeDue)throw RangeError('contract schedule')
  if(years===0?c.last!==null:!c.last||c.last.year!==Math.min(world.year,c.endYear)||c.last.due!==c.quantity||count(c.last.delivered,'delivery')>c.quantity||c.last.delivered>c.lifetimeDelivered||!['fulfilled','payment','margin','route','labor-or-stock'].includes(c.last.reason))throw RangeError('contract delivery evidence')
 }
 const deliveries=new Map(),journal=new Map()
 for(const t of world.tiles)journal.set(t.id,{freight:0,margin:0,items:Object.fromEntries(products.map(p=>[p,{bought:0,sold:0,paid:0,received:0}]))})
 for(const x of world.tradeProductShipments??[]){
  const {product:p,path,quantity:q,buyPrice,sellPrice,freight,merchantMargin,contractId}=x
  if(!products.includes(p)||!Array.isArray(path)||path.length<2||path.length>policy.maxHops+1||new Set(path).size!==path.length||path.some(id=>!ids.has(id))||path.slice(0,-1).some((id,i)=>!ids.get(id).neighbors.includes(path[i+1])||!ids.get(path[i+1]).neighbors.includes(id))||!count(q,'shipment quantity')||!count(buyPrice,'shipment buy')||!count(sellPrice,'shipment sell')||!Array.isArray(freight)||freight.length!==path.length-1)throw RangeError('invalid product shipment')
  let fees=0
  for(const [i,f] of freight.entries()){if(f.id!==path[i]||!count(f.fee,'product freight'))throw RangeError('invalid freight claim');fees+=f.fee;journal.get(f.id).freight+=f.fee*q}
  if(merchantMargin!==(sellPrice-buyPrice-fees)*q||count(merchantMargin,'merchant margin')&&path.length===2)throw RangeError('merchant payment mismatch')
  journal.get(path[Math.floor(path.length/2)]).margin+=merchantMargin
  const source=journal.get(path[0]).items[p],buyer=journal.get(path.at(-1)).items[p]
  source.sold+=q;source.received+=buyPrice*q;buyer.bought+=q;buyer.paid+=sellPrice*q
  if(contractId!==null){
   const c=contractById.get(contractId)
   if(!c||deliveries.has(contractId)||c.product!==p||JSON.stringify(c.path)!==JSON.stringify(path)||c.buyPrice!==buyPrice||c.sellPrice!==sellPrice||world.year<c.startYear||world.year>c.endYear||c.last.delivered!==q)throw RangeError('shipment contract mismatch')
   deliveries.set(contractId,q)
  }
 }
 for(const c of world.tradeContracts)if(c.last?.year===world.year&&(deliveries.get(c.id)??0)!==c.last.delivered)throw RangeError('missing contract shipment')
 let paid=0n,received=0n
 const totals=new Map(products.map(p=>[p,[0n,0n]]))
 for(const t of world.tiles){
  for(const p of products){fraction(t.tradeProductSuitability[p],'product suitability');count(snapshot.industrialInventory.get(productStockId(t.id,p)),'commodity physical inventory')}
  if(world.prototypePublicFinance)count(snapshot.industrialInventory.get(merchantAccountId(t.id)),"merchant balance")
  if(!world.year)continue
  const e=t.tradeProductEvidence,l=t.localEconomyEvidence;if(!e||e.year!==world.year||!l)throw RangeError('commodity evidence year')
  for(const k of ['openingGoods','foodReserve','foodUnmet','freightReceipts','merchantMargin','transportWorkers'])count(e[k],k)
  if(world.prototypePublicFinance){
   for(const k of ['merchantOpening','merchantWages','merchantClosing'])count(e[k],k)
   if(e.merchantOpening+e.merchantMargin-e.merchantWages!==e.merchantClosing||(world.prototypeMerchantFacilities&&t.merchantFacilityFund?t.merchantFacilityFund.closing:e.merchantClosing)!==snapshot.industrialInventory.get(merchantAccountId(t.id))||world.prototypeMerchantFacilities&&t.merchantFacilityFund&&t.merchantFacilityFund.opening!==e.merchantClosing||e.merchantWages&&!e.transportWorkers)throw Error('merchant balance mismatch')
  }
  const j=journal.get(t.id);if(j.freight!==e.freightReceipts||j.margin!==e.merchantMargin)throw RangeError('commodity route journal mismatch')
  let workers=0,localPaid=0
  for(const p of products){
   const x=e.products[p];for(const k of ['openingStock','demand','quote','produced','bought','sold','consumed','closingStock','productionWorkers','paid','sourceReceipts','forwardSupply','forwardDemand'])count(x[k],k)
   const z=j.items[p];if(x.bought!==z.bought||x.sold!==z.sold||x.paid!==z.paid||x.sourceReceipts!==z.received)throw RangeError('commodity shipment journal mismatch')
   if(x.forwardSupply!==(future.get(JSON.stringify([t.id,p,'forwardSupply']))??0)||x.forwardDemand!==(future.get(JSON.stringify([t.id,p,'forwardDemand']))??0))throw RangeError('future contract plan mismatch')
   if(!x.quote||x.openingStock+x.produced+x.bought-x.sold-x.consumed!==x.closingStock||x.closingStock!==snapshot.industrialInventory.get(productStockId(t.id,p))||x.consumed>x.demand||x.produced>x.productionWorkers*availableYield(t,p,policy))throw RangeError('commodity stock evidence')
   workers+=x.productionWorkers;localPaid+=x.paid;received+=BigInt(x.sourceReceipts);totals.get(p)[0]+=BigInt(x.bought);totals.get(p)[1]+=BigInt(x.sold)
  }
  if(workers+(l.ventureProduction??0)!==l.commodityProduction||e.transportWorkers!==l.commodityTransport||localPaid>(e.foodUnmet?0:Math.max(0,e.openingGoods-e.foodReserve)))throw RangeError('commodity labor or food budget mismatch')
  paid+=BigInt(localPaid);received+=BigInt(e.freightReceipts)+BigInt(e.merchantMargin)
 }
 if(paid!==received||[...totals.values()].some(([a,b])=>a!==b))throw RangeError('commodity payment conservation')
}
