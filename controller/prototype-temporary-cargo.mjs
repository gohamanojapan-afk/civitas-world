import {equipmentCapacity} from './prototype-entrepreneur-equipment.mjs'
import {entrepreneurId} from './prototype-entrepreneur.mjs'
import {createEntrepreneurMarket} from './prototype-entrepreneur.mjs'
// Funded direct porter contracts. Existing freight is cleared first; temporary
// crews use genuine residual physical room and compete for quarterly workers.
import {count} from '../engine/src/models/numeric.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {oneFoodLot} from './prototype-classified-food-market.mjs'
import {serviceWageBid,serviceWageCost} from './prototype-worker-market.mjs'
export const temporaryCargoSettings=Object.freeze({version:1,dedicatedAnnualKcal:3400000,maxWorkersPerEdgeQuarter:5})
const pair=(a,b)=>JSON.stringify([a,b].sort())
export function createTemporaryCargoMarket(w,{snapshot,stock,tiles,opening,operations,rows}){
 if(!w.prototypeTemporaryCargo)return null
 const p=w.prototypeTemporaryCargo,days=w.prototypeQuarterlyWork.daysPerQuarter,base=w.prototypeFoodCommerce.maxKcalPerGoods,scale=goodsScale(w),deals=[],offers=[],used=new Map(),exchanges=[]
 const food=opening.food,lots=opening.cargoLots,entrepreneurs=createEntrepreneurMarket(w,stock,operations),gear=w.prototypeEntrepreneurEquipment,gearUse=new Map()
 const edgeUse=e=>used.get(pair(e.a,e.b))??0
 const room=e=>Math.max(0,e.physicalLimit-e.used-e.ordinaryRoom-edgeUse(e))
 const potential=(e,a,b,i)=>{
  const qa=opening.priceQuotes.get(a),qb=opening.priceQuotes.get(b),sa=opening.classifiedFoodRows.get(a).classes[i],sb=opening.classifiedFoodRows.get(b).classes[i]
  const cash=stock.get('goods:'+b),need=Math.max(0,qb.demand-food.get(b)-qb.forecast),surplus=Math.max(0,food.get(a)-qa.demand)
  const unit= Math.floor(p.dedicatedAnnualKcal*days/360/e.difficulty)
  const ask=sa.quote,bid=sb.quote
  if(bid<=ask||!cash||!unit)return null
  const desired=Math.min(room(e),Math.max(0,need-e.ordinaryRoom),surplus,lots.get(a)[i],Math.floor(cash*base/(bid*scale)))
  if(!desired)return null
  return {desired,unit,ask,bid,cash,surplus,need}
 }
 function post(quarter,capacity){
  const result=[]
  for(const e of opening.temporaryCargoEdges)for(const [a,b] of [[e.a,e.b],[e.b,e.a]])for(const i of [0,2,4]){
   const available=capacity.get(a)??0
   if(!available)continue
   const x=potential(e,a,b,i);if(!x)continue
   const wanted=Math.min(p.maxWorkersPerEdgeQuarter,Math.ceil(x.desired/x.unit)),bps=serviceWageBid(wanted*days,available*days,w.prototypeWorkerMarket)
   const q=Math.min(x.desired,x.unit),wage=serviceWageCost(w,days,bps)
   if(Math.floor(q*x.bid*scale/base)-Math.ceil(q*x.ask*scale/base)<=wage)continue
   const o={id:JSON.stringify([w.year+1,quarter,a,b,i]),year:w.year+1,quarter,origin:a,buyer:b,foodClass:i,wageBps:bps,wantedWorkers:wanted,availableWorkers:available,filledWorkers:0,e}
   offers.push(o);result.push({id:o.id,offer:o,cargo:true})
  }
  return result
 }
 function fill(o,capacity,quarterEdges){
  const {e,origin:a,buyer:b,foodClass:i}=o,key=pair(a,b)
  for(let n=0;n<o.wantedWorkers;n++){
   if(!(capacity.get(a)>0)||(quarterEdges.get(key)??0)>=p.maxWorkersPerEdgeQuarter)break
   const x=potential(e,a,b,i);if(!x)break
   const wage=serviceWageCost(w,days,o.wageBps),gearKey=JSON.stringify([o.quarter,a])
   const equipped=gear&&((gearUse.get(gearKey)??0)<tiles.get(a).entrepreneurEquipmentUnits)&&x.desired>x.unit&&stock.get(entrepreneurId(a))>=Math.ceil(Math.min(x.desired,equipmentCapacity(x.unit,gear))*x.ask*scale/base)+wage
   const unit=equipped?equipmentCapacity(x.unit,gear):x.unit,q=Math.min(x.desired,unit),seller=Math.ceil(q*x.ask*scale/base),paid=Math.floor(q*x.bid*scale/base),margin=paid-seller-wage
   if(margin<=0||paid>x.cash)break
   const typed={foodLots:oneFoodLot(i,q)},transit='barter:'+a,from='goods:'+b,to='goods:'+a
   // A solvent worker-owned merchant advances the cost before shipment.
   // Otherwise the original buyer-funded peddler remains an alternative.
   const advance=entrepreneurs?.fund(a,seller,wage)
   operations.push({kind:'dispatchFood',from:a,to:transit,amount:q,...typed},{kind:'deliverFood',from:transit,to:b,amount:q,...typed})
   let entrepreneur
   if(advance){entrepreneur=entrepreneurs.settle(a,b,paid,margin,advance);if(equipped)gearUse.set(gearKey,(gearUse.get(gearKey)??0)+1)}
   else{
    operations.push({kind:'moveIndustrialStock',from,to,amount:seller},{kind:'moveIndustrialStock',from,to,amount:wage},{kind:'moveIndustrialStock',from,to,amount:margin})
    stock.set(from,x.cash-paid);stock.set(to,count(stock.get(to)+paid,'cargo receipts'))
   }
   food.set(a,food.get(a)-q);food.set(b,count(food.get(b)+q,'temporary delivery'));lots.get(a)[i]-=q;lots.get(b)[i]+=q
   const sa=opening.classifiedFoodRows.get(a).classes[i],sb=opening.classifiedFoodRows.get(b).classes[i]
   sa.sold+=q;sa.sellerGoods+=seller;sb.bought+=q;sb.buyerGoods+=paid
   const contract={year:o.year,quarter:o.quarter,offerId:o.id,origin:a,buyer:b,foodClass:i,days,wageBps:o.wageBps,food:q,sellerGoods:seller,buyerGoods:paid,wage,margin,ask:x.ask,bid:x.bid,buyerOpeningGoods:x.cash,donorSurplus:x.surplus,buyerNeed:x.need,unitCapacity:unit,...(gear?{baseUnitCapacity:x.unit,equipmentUsed:equipped?1:0}:{}),physicalLimit:e.physicalLimit,openingUsed:e.used,ordinaryRoom:e.ordinaryRoom,physicalRoom:room(e),...(entrepreneur?{entrepreneur}:{})}
   deals.push(contract);o.filledWorkers++
   used.set(key,edgeUse(e)+q);quarterEdges.set(key,(quarterEdges.get(key)??0)+1);capacity.set(a,capacity.get(a)-1)
   const r=rows.get(a);r.quarterWorkers[o.quarter-1]++;r.cargoDays+=days;r.cargoWages+=wage;r.cargoProfit+=margin
   exchanges.push({donor:a,recipient:b,food:q,goods:seller,foodClass:i,temporaryCargo:true,cargoContractId:JSON.stringify([o.id,n]),cargoWage:wage,cargoProfit:margin,...(entrepreneur?{entrepreneurAccount:entrepreneur.account,retainedMerchantGoods:margin}:{}),...e.details,carrierFees:[{tileId:a,goods:wage+margin}]})
  }
 }
 function finish(){
  // Ordinary harvest quota was reserved; also cap it against the hard
  // physical ceiling after realised temporary shipments.
  for(const e of opening.temporaryCargoEdges){
   const left=Math.max(0,e.physicalLimit-e.used-edgeUse(e))
   for(const [edges,key] of [[opening.harvestEdges,'capacity'],[opening.harvestAuditEdges,'edgeRoom']])for(const h of edges??[])if(pair(h.a,h.b)===pair(e.a,e.b))h[key]=Math.min(h[key],left)
  }
  const equipmentDemand=new Map()
  if(gear){
   const proven=new Map()
   for(const d of deals)if(d.entrepreneur){
    const prior=equipmentDemand.get(d.origin)??{unserved:0,unit:0,peakAdvance:0,nextAdvance:0,peakCrews:0,spread:0,crews:[0,0,0,0]};prior.peakAdvance=Math.max(prior.peakAdvance,d.sellerGoods+d.wage);prior.crews[d.quarter-1]++;prior.peakCrews=Math.max(...prior.crews);equipmentDemand.set(d.origin,prior)
    proven.set(JSON.stringify([d.origin,d.buyer,d.foodClass]),d)
   }
   for(const e of opening.temporaryCargoEdges)for(const [a,b] of [[e.a,e.b],[e.b,e.a]])for(const i of [0,2,4]){
    const d=proven.get(JSON.stringify([a,b,i]));if(!d)continue
    const x=potential(e,a,b,i);if(!x)continue
    const q=Math.min(x.desired,equipmentCapacity(x.unit,gear)),seller=Math.ceil(q*x.ask*scale/base),paid=Math.floor(q*x.bid*scale/base)
    if(paid<=seller+d.wage||stock.get(entrepreneurId(a))<seller+d.wage)continue
    // Use the largest proven route opportunity, not the sum of overlapping
    // offers that could claim the same donor stock or buyer budget twice.
    const prior=equipmentDemand.get(a);if(x.desired>prior.unserved){prior.unserved=x.desired;prior.unit=x.unit;prior.nextAdvance=seller+d.wage;prior.spread=x.bid-x.ask;prior.opportunity={buyer:b,foodClass:i,ask:x.ask,bid:x.bid,wage:d.wage}}
   }
  }
  return {contracts:deals,offers:offers.map(({e,...o})=>o),exchanges,...(entrepreneurs?{entrepreneurRows:entrepreneurs.finish()}:{}),...(gear?{equipmentDemand}:{})}
 }
 return {post,fill,finish}
}
export function validateTemporaryCargo(w,rows){
 const p=w.prototypeTemporaryCargo
 if(!p){if(w.temporaryCargoContracts!==undefined||w.temporaryCargoOffers!==undefined)throw RangeError('unconfigured cargo');return}
 if(Object.keys(p).length!==Object.keys(temporaryCargoSettings).length||Object.keys(temporaryCargoSettings).some(k=>p[k]!==temporaryCargoSettings[k])||!w.prototypeWorkerMarket||!Array.isArray(w.temporaryCargoContracts)||!Array.isArray(w.temporaryCargoOffers))throw RangeError('temporary cargo settings')
 const tiles=new Map(w.tiles.map(t=>[t.id,t])),offers=new Map(),edgeWorkers=new Map(),edgeCargo=new Map(),base=w.prototypeFoodCommerce.maxKcalPerGoods,scale=goodsScale(w)
 for(const o of w.temporaryCargoOffers){
  for(const k of ['year','quarter','foodClass','wageBps','wantedWorkers','availableWorkers','filledWorkers'])count(o[k],k)
  if(o.year!==w.year||o.quarter<1||o.quarter>4||![0,2,4].includes(o.foodClass)||!tiles.get(o.origin)?.neighbors.includes(o.buyer)||!tiles.get(o.buyer)?.neighbors.includes(o.origin)||o.id!==JSON.stringify([o.year,o.quarter,o.origin,o.buyer,o.foodClass])||offers.has(o.id)||!o.wantedWorkers||o.wantedWorkers>p.maxWorkersPerEdgeQuarter||!o.availableWorkers||o.wageBps!==serviceWageBid(o.wantedWorkers*90,o.availableWorkers*90,w.prototypeWorkerMarket))throw RangeError('cargo offer')
  offers.set(o.id,{o,filled:0})
 }
 for(const x of w.temporaryCargoContracts){
  const bid=offers.get(x.offerId),o=bid?.o
  for(const k of ['year','quarter','foodClass','days','wageBps','food','sellerGoods','buyerGoods','wage','margin','buyerOpeningGoods','donorSurplus','buyerNeed','unitCapacity','physicalRoom','physicalLimit','openingUsed','ordinaryRoom'])count(x[k],k)
  if(!o||['year','quarter','origin','buyer','foodClass','wageBps'].some(k=>x[k]!==o[k])||x.days!==90||!x.food||x.food>Math.min(x.donorSurplus,x.buyerNeed,x.unitCapacity,x.physicalRoom)||!(x.ask>0)||!(x.bid>x.ask)||x.sellerGoods!==Math.ceil(x.food*x.ask*scale/base)||x.buyerGoods!==Math.floor(x.food*x.bid*scale/base)||x.wage!==serviceWageCost(w,x.days,x.wageBps)||!x.margin||x.buyerGoods!==x.sellerGoods+x.wage+x.margin||x.buyerGoods>x.buyerOpeningGoods)throw RangeError('cargo settlement')
  const edge=pair(x.origin,x.buyer),prior=edgeCargo.get(edge)??0
  if(x.physicalRoom!==Math.max(0,x.physicalLimit-x.openingUsed-x.ordinaryRoom-prior))throw RangeError('cargo physical capacity')
  edgeCargo.set(edge,prior+x.food)
  bid.filled++;const key=JSON.stringify([x.quarter,pair(x.origin,x.buyer)]),n=(edgeWorkers.get(key)??0)+1;edgeWorkers.set(key,n);if(n>p.maxWorkersPerEdgeQuarter)throw RangeError('cargo crew edge limit')
  const r=rows.get(x.origin);r.quarterWorkers[x.quarter-1]++;r.cargoDays+=x.days;r.cargoWages+=x.wage;r.cargoProfit+=x.margin
 }
 for(const {o,filled} of offers.values())if(o.filledWorkers!==filled||filled>Math.min(o.wantedWorkers,o.availableWorkers))throw RangeError('cargo offer fills')
}
