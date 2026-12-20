// Integrated 236: provisional local spot-market permissions, distinct from
// sovereignty, formal treaties and credit. Legacy institutional trade remains.
// SM05 transport-network and Integrated 234 shared edge/tile limits motivate
// bounded local routes; no implied international transit rights.
import {count,fraction} from '../engine/src/models/numeric.mjs'
const pair=(a,b)=>JSON.stringify([a,b].sort())
export function createLocalCommerceGate(world,ledger,physical,settings){
 fraction(settings.localTrust,'local spot trust');fraction(settings.stateTrust,'state frontier trust')
 const communities=new Set((world.entities.institutions??[]).filter(x=>x.kind==='prototype-community').map(x=>x.tileId))
 const active=new Set((world.entities.nations??[]).filter(x=>x.status==='active').map(x=>x.id))
 return (a,b)=>{
  if(!a.neighbors.includes(b.id)||!b.neighbors.includes(a.id))return 'nonreciprocal'
  if(physical!==null&&!physical.has(pair(a.id,b.id)))return 'no-physical-link'
  if([a,b].some(t=>t.legalOwnerId!==t.effectiveControllerId))return 'control-mismatch'
  if(a.legalOwnerId!==null&&b.legalOwnerId!==null)return 'existing-state-jurisdiction'
  if([a,b].some(t=>!communities.has(t.id)))return 'no-local-institution'
  if([a,b].some(t=>!(ledger.population.get(t.id)>0)))return 'no-population'
  if([a,b].some(t=>t.legalOwnerId!==null&&(!active.has(t.legalOwnerId)||!(t.annualSocial?.government?.institutionTrust>=settings.stateTrust))))return 'state-frontier-policy-gate'
  if([a,b].some(t=>t.legalOwnerId===null&&!(t.annualSocial?.government?.institutionTrust>=settings.localTrust)))return 'local-trust-gate'
  return 'permitted'
 }
}
// Recipient-rooted bounded search: only already authorized domestic/local
// edges; no treaty edges, no path touching two distinct sovereigns, no loops.
// BFS explores one shortest path per (tile, sovereign context). Remaining
// capacity prunes depleted legs; deterministic, not globally optimal.
export function localCaravanPaths(recipient,links,by,maxHops,remainingCapacity){
 count(maxHops,'merchant hop limit');if(maxHops<2||maxHops>4)throw RangeError('merchant hop limit')
 const queue=[{path:[recipient.id],owner:recipient.legalOwnerId}],seen=new Set([JSON.stringify([recipient.id,recipient.legalOwnerId])]),out=[]
 for(let i=0;i<queue.length;i++){
  const {path,owner}=queue[i],last=by.get(path.at(-1)),hops=path.length-1
  if(hops>=maxHops)continue
  for(const id of links.get(last.id)??[]){
   if(path.includes(id))continue
   const next=by.get(id),other=next?.legalOwnerId
   if(!next||other===undefined||owner!==null&&other!==null&&other!==owner||!remainingCapacity(last,next))continue
   const sovereign=owner??other,key=JSON.stringify([id,sovereign]);if(seen.has(key))continue
   seen.add(key);const p=[...path,id];queue.push({path:p,owner:sovereign})
   if(p.length>=3)out.push([...p].reverse())
  }
 }
 return out
}
// The buyer actually pays each intermediate resident community existing
// goods (one unit in the legacy policy). These are observed gross transport receipts, not net profits,
// fictitious firms, new balances or additional goods.
export function applyPrototypeCarrierHistory(world,exchanges){
 if(world.prototypeLocalCommerce?.mode!=='caravan')return
 const priceTiles=world.prototypeRegionalPrices?new Map(world.tiles.map(t=>[t.id,t])):null
 const carriers=world.entities.merchantCarriers??=[],routes=world.entities.merchantRoutes??=[]
 const byCarrier=new Map(carriers.map(c=>[c.tileId,c])),byRoute=new Map(routes.map(r=>[r.id,r])),activeCarriers=new Set(),activeRoutes=new Set()
 for(const x of exchanges){
  if(!x.carrierFees?.length)continue
  const path=x.routeTileIds
  if(!Array.isArray(path)||path[0]!==x.donor||path.at(-1)!==x.recipient||path.length!==x.carrierFees.length+2||new Set(path).size!==path.length)throw RangeError('unverified carrier path')
  const rid=JSON.stringify(['merchant-route',...path]),r=byRoute.get(rid)??{id:rid,routeTileIds:[...path],formedYear:world.year,lastServiceYear:world.year,status:'active',totalFood:0,totalFeeGoods:0}
  if(!byRoute.has(rid)){routes.push(r);byRoute.set(rid,r)}
  if(world.prototypeRegionalPrices&&!r.feeGoodsByCarrier){if(r.totalFeeGoods%(path.length-2))throw RangeError('legacy fee history');r.feeGoodsByCarrier=Object.fromEntries(path.slice(1,-1).map(id=>[id,r.totalFeeGoods/(path.length-2)]))}
  r.lastServiceYear=world.year;r.status='active';r.totalFood=count(r.totalFood+x.food,'route food');activeRoutes.add(rid)
  for(const [i,fee] of x.carrierFees.entries()){
   if(fee.tileId!==path[i+1]||!count(fee.goods,'fee')||!world.prototypeRegionalPrices&&fee.goods!==1||world.prototypeRegionalPrices&&fee.goods!==(world.prototypeGoodsScale??1)*priceTiles.get(fee.tileId)?.regionalPriceEvidence?.serviceQuote)throw RangeError('unverified carrier receipt')
   let c=byCarrier.get(fee.tileId)
   if(!c){c={id:JSON.stringify(['merchant-carrier',fee.tileId]),tileId:fee.tileId,formedYear:world.year,lastServiceYear:world.year,status:'active',grossGoodsReceipts:0,totalFoodHandled:0};carriers.push(c);byCarrier.set(fee.tileId,c)}
   c.lastServiceYear=world.year;c.status='active';c.grossGoodsReceipts=count(c.grossGoodsReceipts+fee.goods,'carrier gross receipts');c.totalFoodHandled=count(c.totalFoodHandled+x.food,'carrier handled food');r.totalFeeGoods=count(r.totalFeeGoods+fee.goods,'route fees');if(r.feeGoodsByCarrier)r.feeGoodsByCarrier[fee.tileId]=count(r.feeGoodsByCarrier[fee.tileId]+fee.goods,'route carrier fees');activeCarriers.add(c.tileId)
  }
 }
 for(const c of carriers)if(!activeCarriers.has(c.tileId))c.status='dormant'
 for(const r of routes)if(!activeRoutes.has(r.id))r.status='dormant'
 if(carriers.length)world.entities.merchantCarriers=carriers
 if(routes.length)world.entities.merchantRoutes=routes
 validatePrototypeCarrierHistory(world)
}

export function validatePrototypeCarrierHistory(world){
 const carriers=world.entities?.merchantCarriers??[],routes=world.entities?.merchantRoutes??[]
 if(!carriers.length&&!routes.length)return
 if(world.prototypeLocalCommerce?.mode!=='caravan')throw RangeError('carrier registry without policy')
 const ids=new Set(world.tiles.map(t=>t.id)),by=new Map(),rids=new Set(),fees=new Map(),handled=new Map()
 const validDates=x=>Number.isSafeInteger(x.formedYear)&&Number.isSafeInteger(x.lastServiceYear)&&x.formedYear>0&&x.lastServiceYear>=x.formedYear&&x.lastServiceYear<=world.year&&x.status===(x.lastServiceYear===world.year?'active':'dormant')
 for(const c of carriers){if(!ids.has(c.tileId)||by.has(c.tileId)||c.id!==JSON.stringify(['merchant-carrier',c.tileId])||!validDates(c)||!count(c.grossGoodsReceipts,'carrier receipts')||!count(c.totalFoodHandled,'carrier volume'))throw RangeError('invalid merchant carrier');by.set(c.tileId,c)}
 for(const r of routes){const p=r.routeTileIds;if(!Array.isArray(p)||p.length<3||p.length>world.prototypeLocalCommerce.maxHops+1||new Set(p).size!==p.length||p.some(id=>!ids.has(id))||r.id!==JSON.stringify(['merchant-route',...p])||rids.has(r.id)||!validDates(r)||!count(r.totalFood,'route food')||!count(r.totalFeeGoods,'route fees')||!r.feeGoodsByCarrier&&r.totalFeeGoods%(p.length-2))throw RangeError('invalid merchant route');rids.add(r.id)
  const middle=p.slice(1,-1);if(r.feeGoodsByCarrier&&(Object.keys(r.feeGoodsByCarrier).length!==middle.length||middle.some(id=>!count(r.feeGoodsByCarrier[id],'carrier fee history'))||middle.reduce((n,id)=>n+BigInt(r.feeGoodsByCarrier[id]),0n)!==BigInt(r.totalFeeGoods)))throw RangeError('invalid per-carrier fee history')
  for(const id of middle){if(!by.has(id))throw RangeError('missing carrier');fees.set(id,(fees.get(id)??0n)+BigInt(r.feeGoodsByCarrier?.[id]??(r.totalFeeGoods/(p.length-2))));handled.set(id,(handled.get(id)??0n)+BigInt(r.totalFood))}
 }
 for(const [id,c] of by)if(BigInt(c.grossGoodsReceipts)!==fees.get(id)||BigInt(c.totalFoodHandled)!==handled.get(id))throw RangeError('carrier receipt history mismatch')
}
