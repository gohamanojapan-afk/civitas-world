// Integrated 235: read-only opening access cross-section, joined to actual
// committed shortage afterward. No paths, stocks, laws or forecast inputs
// are created by this observer. One primary reason per shortage tile-year.
export const FOOD_ACCESS_REGIONS=Object.freeze([
 {label:'Japan',referenceRegionId:'region:181'},{label:'France',referenceRegionId:'region:2761'},
 {label:'Nile',referenceRegionId:'region:873'},{label:'Sahara',referenceRegionId:'region:3086'}
])
export const nearestSurplusSteps=(tiles,donors)=>{
 const by=new Map(tiles.map(t=>[t.id,t])),steps=new Map(),queue=[]
 for(const id of donors){steps.set(id,0);queue.push(id)}
 for(let i=0;i<queue.length;i++){const id=queue[i],t=by.get(id)
  for(const next of t.neighbors){if(steps.has(next)||!by.get(next)?.neighbors.includes(id))continue;steps.set(next,steps.get(id)+1);queue.push(next)}
 }
 return steps
}
// Inputs are the exact opening barter queue and the same planner closures.
// Physical distance is topological (reciprocal geographic adjacency), NOT
// permission or feasible transport. An opening opportunity ignores competing
// routes and later migration/harvest; it is an upper bound, not a transaction.
export function observeOpeningFoodAccess({world,ledger,reserveFor,borders,domesticLinks,describeBorder,remainingCapacity,routeLimit,assess,localGate,merchantPaths,carrierDetails,merchantNeed,pricedDomesticCarrier=false,informalBorders=[],informalDetails,informalSurplus,maxHops=2}){
 const by=new Map(world.tiles.map(t=>[t.id,t])),surplus=new Map(world.tiles.map(t=>[t.id,Math.max(0,ledger.food.get(t.id)-reserveFor(t))]))
 const steps=nearestSurplusSteps(world.tiles,[...surplus].filter(([id,n])=>n>0||informalSurplus?.(by.get(id))>0).map(([id])=>id))
 const rows=new Map(),row=id=>{
  if(!rows.has(id))rows.set(id,{permittedDonorRoutes:0,demandRoutes:0,capacityRoutes:0,paymentRoutes:0,priceRejected:0,feasibleRoutes:0,maxFeasibleKcal:0,excluded:{},localGateOutcomes:{}})
  return rows.get(id)
 }
 const inspect=(donor,recipient,details,reason,route)=>{
  // Match the actual community buffer; a generic geometric surplus alone
  // does not establish that a community donor may sell it.
  const buffer=details.communityTrade?Math.ceil(reserveFor(donor)*1.25):reserveFor(donor)
  if(details.informalTrade?!informalSurplus(donor):ledger.food.get(donor.id)<=buffer)return
  const r=row(recipient.id)
  if(reason){r.excluded[reason]=(r.excluded[reason]??0)+1;return}
  r.permittedDonorRoutes++
  let capacity=Math.min(routeLimit(route),details.merchantTransit?merchantNeed(recipient):Number.MAX_SAFE_INTEGER)
  for(let i=1;i<route.length;i++)capacity=Math.min(capacity,remainingCapacity(by.get(route[i-1]),by.get(route[i])))
  const check=assess(donor,recipient,capacity,details)
  if(check.reason==='no-recipient-food-demand'||check.reason==='no-donor-food-surplus')return
  r.demandRoutes++
  if(!capacity||check.reason==='no-transport-capacity')return
  r.capacityRoutes++
  if(check.reason==='no-payment-goods')return
  r.paymentRoutes++
  if(check.reason==='no-price-margin'){r.priceRejected++;return}
  if(check.reason||!check.amount)return
  r.feasibleRoutes++;r.maxFeasibleKcal=Math.max(r.maxFeasibleKcal,check.amount)
 }
 for(const [k,[a,b]] of borders){const {reason,details}=describeBorder(k,a,b)
  inspect(a,b,details,reason,[a.id,b.id]);inspect(b,a,details,reason,[b.id,a.id])
 }
 for(const {a,b,gate} of informalBorders)for(const [donor,recipient] of [[a,b],[b,a]])inspect(donor,recipient,informalDetails(donor,recipient,gate),gate.reason,[donor.id,recipient.id])
 // Exact two-edge candidate shape of the existing domestic-only transit
 // planner, without its sequential stock/capacity depletion.
 for(const [id,links] of domesticLinks){if(!surplus.get(id))continue
  const donor=by.get(id),adjacent=new Set(links.map(t=>t.id))
  for(const middle of links)for(const recipient of domesticLinks.get(middle.id)??[]){
   if(recipient===donor||adjacent.has(recipient.id))continue
   inspect(donor,recipient,{domestic:true,sovereignId:donor.legalOwnerId,treatyId:null,...(pricedDomesticCarrier?{carrierFeeTiles:[middle.id]}:{})},null,[id,middle.id,recipient.id])
  }
 }
 // Report prospective local gate results on physically adjacent reserve gaps;
 // counts are opportunities, not unique shortage years or authorizations.
 if(localGate)for(const t of world.tiles){if(ledger.food.get(t.id)>=reserveFor(t))continue;for(const id of t.neighbors){const donor=by.get(id);if(!donor||!surplus.get(id)||!donor.neighbors.includes(t.id))continue;const r=row(t.id),k=localGate(donor,t);r.localGateOutcomes[k]=(r.localGateOutcomes[k]??0)+1}}
 if(merchantPaths)for(const t of world.tiles){if(!merchantNeed(t)||steps.get(t.id)===undefined||steps.get(t.id)>maxHops||rows.get(t.id)?.feasibleRoutes)continue;for(const path of merchantPaths(t)){const donor=by.get(path[0]);if(!surplus.get(donor.id))continue;inspect(donor,t,carrierDetails(path),null,path)}}
 return {maxHops,steps,rows,openingReserveSatisfied:new Set(world.tiles.filter(t=>ledger.food.get(t.id)>=reserveFor(t)).map(t=>t.id))}
}
const reasonFor=(r,steps,reserveSatisfied,maxHops)=>{
 if(r?.feasibleRoutes)return 'opening-feasible-route'
 if(r?.demandRoutes){
  if(!r.capacityRoutes)return 'no-opening-transport-capacity'
  if(!r.paymentRoutes)return 'no-payment-goods-on-capable-route'
  if(r.priceRejected)return 'no-price-margin'
  return 'no-settlement-account'
 }
 if(r?.permittedDonorRoutes)return 'no-opening-route-demand'
 if(reserveSatisfied)return 'no-opening-reserve-gap'
 if(steps===undefined)return 'no-surplus-in-connected-component'
 if(steps>maxHops)return maxHops===2?'nearest-surplus-beyond-two-edges':'nearest-surplus-beyond-route-limit'
 return 'nearby-surplus-no-eligible-route'
}
const distanceBand=n=>n===undefined?'unreachable':n<=2?String(n):n<=5?'3-5':n<=10?'6-10':'11+'
const fresh=()=>({tiles:0,unmet:0n,foodShortageDeaths:0n,actualImports:0n,maxSingleRouteKcal:0n,reasons:{},nearestSurplusSteps:{},excludedDirectRoutes:{},localGateOutcomes:{}})
const bucket=(map,k)=>map[k]??={tiles:0,unmet:0n,foodShortageDeaths:0n}
function add(b,e,deaths,reason,dist,r){
 b.tiles++;b.unmet+=BigInt(e.unmet);b.foodShortageDeaths+=BigInt(deaths);b.actualImports+=BigInt(e.imports);b.maxSingleRouteKcal+=BigInt(r?.maxFeasibleKcal??0)
 for(const [map,k] of [[b.reasons,reason],[b.nearestSurplusSteps,distanceBand(dist)]]){const row=bucket(map,k);row.tiles++;row.unmet+=BigInt(e.unmet);row.foodShortageDeaths+=BigInt(deaths)}
 for(const [k,n] of Object.entries(r?.excluded??{}))b.excludedDirectRoutes[k]=(b.excludedDirectRoutes[k]??0)+n
 for(const [k,n] of Object.entries(r?.localGateOutcomes??{}))b.localGateOutcomes[k]=(b.localGateOutcomes[k]??0)+n
}
const serialize=b=>({tiles:b.tiles,unmet:b.unmet.toString(),foodShortageDeaths:b.foodShortageDeaths.toString(),actualImports:b.actualImports.toString(),maxSingleRouteKcal:b.maxSingleRouteKcal.toString(),reasons:Object.fromEntries(Object.entries(b.reasons).map(([k,v])=>[k,{tiles:v.tiles,unmet:v.unmet.toString(),foodShortageDeaths:v.foodShortageDeaths.toString()}])),nearestSurplusSteps:Object.fromEntries(Object.entries(b.nearestSurplusSteps).map(([k,v])=>[k,{tiles:v.tiles,unmet:v.unmet.toString(),foodShortageDeaths:v.foodShortageDeaths.toString()}])),excludedDirectRoutes:b.excludedDirectRoutes,localGateOutcomes:b.localGateOutcomes})
export function summarizeFoodAccess(openingAccess,closing){
 if(!openingAccess)return null
 const global=fresh(),sample=new Map(FOOD_ACCESS_REGIONS.map(s=>[s.referenceRegionId,{...s,observedTiles:0,data:fresh()}]))
 for(const t of closing.tiles){
  const group=sample.get(t.referenceRegionId??t.regionId);if(group)group.observedTiles++
  const e=t.annualFoodEvidence
  if(e?.year!==closing.year||!(e.unmet>0))continue
  const r=openingAccess.rows.get(t.id),dist=openingAccess.steps.get(t.id),reason=reasonFor(r,dist,openingAccess.openingReserveSatisfied.has(t.id),openingAccess.maxHops??2),deaths=t.annualVitalEvidence?.shortageDeaths??0
  add(global,e,deaths,reason,dist,r);if(group)add(group.data,e,deaths,reason,dist,r)
 }
 return {schema:'civitas-food-access-v1',scope:closing.prototypeCorridorTrade?'actual-shortage-tiles / opening conventional and informal opportunity; corridor orders reported separately':'actual-shortage-tiles / opening opportunity, not causal proof',maxHops:openingAccess.maxHops??2,...serialize(global),sampleRegions:[...sample.values()].filter(r=>r.observedTiles).map(({data,...r})=>({...r,...serialize(data)}))}
}
