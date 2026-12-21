import {releaseWorkerSavings} from './prototype-worker-market.mjs'
import {createClassifiedFoodMarket,oneFoodLot} from './prototype-classified-food-market.mjs'
import {createWarehouseMarket} from './prototype-warehouse-procurement.mjs'
import {planMerchantVentures} from './prototype-merchant-ventures.mjs'
import {beginPublicFinance,finishPublicFinance} from './prototype-public-finance.mjs'
import {transportEffortWeight,transportEffortScale} from './prototype-food-commerce.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {corridorCandidates,corridorFreightQuotes,corridorSettlement,freightFundAllocation,roadFundId} from './prototype-corridor-commerce.mjs'
import {informalSellable,informalTransportQuote,createInformalTradeGate} from './prototype-informal-commerce.mjs'
import {commerceDistanceKm,foodCommerceForecast,foodCommerceNeed,foodGoodsSettlement,createCommerceHandling} from './prototype-food-commerce.mjs'
import {createRegionalPriceQuotes,pricedFoodSettlement} from './prototype-regional-prices.mjs'
import {createLocalCommerceGate,localCaravanPaths} from './prototype-local-commerce.mjs'
import {observeOpeningFoodAccess} from './food-access-diagnostics.mjs'
import {observeBarterOpening} from './barter-diagnostics.mjs'
import {considerPrototypeOccupation,endPrototypeOccupations,updatePrototypeOccupationAdministration,registerPrototypeLiberationObjectives,recordPrototypeLiberationOutcomes} from './prototype-occupation.mjs'
import {prototypeTransportCapacity} from './prototype-investment.mjs'
import {createRegionPartition,reconcileRegionSovereignty,mergeCompatibleSmallRegions,applyTileOwnedPartition} from '../world/region-partition.mjs'
import {configuredOriginalLineageAssessment} from '../engine/src/models/configured-persons.mjs'
import {configuredDiplomaticProjection} from '../engine/src/models/configured-diplomacy.mjs'
import {configuredIntegrationProbability,configuredSeparationHazard} from '../engine/src/models/configured-integration.mjs'
import {configuredWarFatigue} from '../engine/src/models/configured-conflict.mjs'
import {evaluateDiplomacy} from '../codex/src/diplomacy.mjs'
import {evaluateIntegrationDynasty} from '../codex/src/integration-dynasty.mjs'
import {evaluateIndependenceEstablishment} from '../codex/src/independence-laws.mjs'
import {evaluatePeaceTerms} from '../codex/src/resources-peace.mjs'
import {selectCompetingProposal} from '../codex/src/contract.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
import {seededScenarioDraw as draw} from './seeded-draw.mjs'
import {treatyUtility} from '../engine/src/models/sm12.mjs'
const uid=(...x)=>JSON.stringify(x)
const pair=(a,b)=>uid(...[a,b].sort())
const gate=(id,met)=>[{id,met}]
const avg=(a,f)=>a.reduce((s,x)=>s+f(x),0)/a.length
const rate=p=>-Math.log1p(-p)
const bounded=x=>Math.max(0,Math.min(1,x))
const lineageRows=[['サクラ',[65,95,45,40,90,98]],['リベルタ',[95,30,70,65,45,80]],['アカデミア',[80,40,98,50,35,85]],['ポルト',[40,25,55,98,60,75]],['フォルム',[75,50,65,70,95,90]],['コンコルディア',[70,75,80,60,65,88]]]
// SM10 §42: permanent lineages and authority profiles. Locations are NOT
// inferred from modern geography or assigned as historical sovereign states.
export function initializePrototypeLineages(world){
 const rows=lineageRows.map(([name,authority],i)=>({id:'original-civilization:'+i,name,authority:[...authority],originTileId:null,permanent:true}))
 configuredOriginalLineageAssessment({lineageIds:rows.map(r=>r.id),matrix:rows.map(r=>r.authority),failedLiberations:0})
 world.entities.civilizations=rows
}
// Existing GEO-08 partition operates on the active subset; tile stocks stay
// in place. Compatibility is conservatively restricted to original regions.
export function initializePrototypeRegions(world){
 const groups=new Map()
 for(const t of world.tiles){t.referenceRegionId=t.regionId;const id=t.regionId;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(t.id)}
 world.regions=[...groups].map(([id,tileIds])=>({id,tileIds}))
 reconcilePrototypeRegions(world)
}
// A valid already compact partition need not be rebuilt every year.
function alreadyCompact(world,by){
 const groups=new Map(world.regions.map(r=>[r.id,r]))
 if(groups.size!==world.regions.length)return false
 for(const r of world.regions){
  if(Object.keys(r).some(k=>!['id','tileIds'].includes(k))||!Array.isArray(r.tileIds)||r.tileIds.some((id,i)=>i>0&&r.tileIds[i-1]>id))return false
 }
 let partition
 try{partition=createRegionPartition(world.tiles,world.regions)}catch(e){if(['Mixed sovereignty','Disconnected region'].includes(e.message))return false;throw e}
 for(const t of world.tiles){
  if(partition.regionOf(t.id)!==t.regionId)return false
  const a=groups.get(t.regionId),x=by.get(a.tileIds[0])
  for(const id of t.neighbors){
   const u=by.get(id);if(!u||t.id>=id)continue
   if(!u.neighbors.includes(t.id))throw Error('Asymmetric permanent adjacency')
   const other=partition.regionOf(id);if(other===t.regionId)continue
   const b=groups.get(other)
   if(!b||a.tileIds.length+b.tileIds.length>9)continue
   const y=by.get(b.tileIds[0])
   if(x.legalOwnerId===y.legalOwnerId&&x.effectiveControllerId===y.effectiveControllerId&&x.referenceRegionId===y.referenceRegionId)return false
  }
 }
 return true
}
export function reconcilePrototypeRegions(world){
 if(!world.regions)return
 const by=new Map(world.tiles.map(t=>[t.id,t]))
 if(alreadyCompact(world,by))return
 const split=reconcileRegionSovereignty(world.tiles,world.regions)
 const {partition}=mergeCompatibleSmallRegions(world.tiles,split,(a,b)=>by.get(a.tileIds[0]).referenceRegionId===by.get(b.tileIds[0]).referenceRegionId)
 const next=applyTileOwnedPartition(world,partition,{regionOwnedStateAbsent:true})
 world.regions=next.regions;world.tiles=next.tiles
}
export function validatePrototypeRegions(world){
 if(!world.regions)return
 const p=createRegionPartition(world.tiles,world.regions)
 for(const t of world.tiles)if(p.regionOf(t.id)!==t.regionId)throw Error('region identity mismatch')
}
function record(w,kind,subjects,law,extra={},index){
 const id=uid(kind,w.year,...subjects,...(extra.harvestTrade?['harvest',String(extra.foodClass)]:extra.temporaryCargo?['temporary-cargo',extra.cargoContractId]:[]))
 if(index?index.eventIds.has(id):w.annualChronicle.some(x=>x.eventId===id))throw Error('duplicate international event')
 const affected=index?[...new Set(subjects.flatMap(id=>[...(index.tiles.has(id)?[index.tiles.get(id)]:[]),...(index.nations.get(id)?.tileIds??[]).map(k=>index.tiles.get(k)).filter(t=>t?.legalOwnerId===id)]))].sort((a,b)=>index.order.get(a.id)-index.order.get(b.id)):w.tiles.filter(t=>subjects.includes(t.id)||subjects.includes(t.legalOwnerId))
 const regionIds=[...new Set(affected.map(t=>t.regionId).filter(Boolean))]
 index?.eventIds.add(id)
 w.annualChronicle.push({...describeHistoricalEvent({eventId:id,start:w.year,end:w.year,fields:['politics','economy'],regionIds,affectedRegionIds:regionIds,subjectIds:subjects}),kind,assessmentLawId:law.lawId,...extra})
}
const active=w=>(w.entities.nations??[]).filter(n=>n.status==='active')
const wartime=(w,a,b)=>(w.entities.wars??[]).some(x=>x.status==='active'&&x.pairId===pair(a,b))
function neighbors(w){
 const by=new Map(w.tiles.map(t=>[t.id,t])),out=new Map()
 for(const t of w.tiles)for(const id of t.neighbors){const u=by.get(id);if(!u||!u.neighbors.includes(t.id)||!t.legalOwnerId||!u.legalOwnerId||t.legalOwnerId===u.legalOwnerId)continue;const k=pair(t.legalOwnerId,u.legalOwnerId);if(!out.has(k))out.set(k,[t,u])}
 return out
}
// Explicit barter at opening stocks: one goods unit for a bounded food lot.
// No price, loan, or currency is invented; both legs use the existing ledger.
export function planPrototypeBarter(world,ledger,dailyEnergy,audit,groups=world.entities.populationGroups){
 if(audit){audit.status='evaluated';audit.opening=observeBarterOpening(world,ledger,dailyEnergy)}
 const scale=goodsScale(world)
 const food=new Map(ledger.food),goods=new Map(ledger.industrialInventory),operations=[],exchanges=[]
 const physical=world.prototypeTransportLinks===undefined?null:new Map(world.prototypeTransportLinks.map(x=>[x.id,x.capacity]))
 const relations=new Map((world.internationalRelations??[]).map(r=>[r.id,r])),warPairs=new Set((world.entities.wars??[]).filter(w=>w.status==='active').map(w=>w.pairId))
 const tileById=new Map(world.tiles.map(t=>[t.id,t]))
 const usedCapacity=new Map(),domesticLinks=new Map(),exchangedPairs=new Set()
 const policy=world.prototypeFoodCommerce,network=policy?.mode==='network'
 if(policy&&!['need-aware','network'].includes(policy.mode))throw new RangeError('invalid food commerce policy')
 const handling=network?createCommerceHandling(world,policy):null,edgeCaps=new Map(),edgeBases=new Map(),transportDemand=world.prototypeTransportGrowth?new Map():null
 const priceQuotes=world.prototypeRegionalPrices?createRegionalPriceQuotes(world,ledger,dailyEnergy):null
 const classMarket=createClassifiedFoodMarket(world,ledger,priceQuotes,operations)
 const informal=world.prototypeInformalTrade,informalGate=informal?createInformalTradeGate(world,ledger,physical):null
 if(informal&&(!priceQuotes||!network||world.prototypeCommunityTrade!==true))throw new RangeError('informal trade requires adaptive network')
 const corridor=world.prototypeCorridorTrade
 if(corridor&&(!informal||!world.prototypeInvestment))throw new RangeError('corridor requires informal trade and investment')
 const local=world.prototypeLocalCommerce,caravan=local?.mode==='caravan',localGate=network&&world.prototypeCommunityTrade===true&&(local||audit)?createLocalCommerceGate(world,ledger,physical,local??{localTrust:.25,stateTrust:.5}):null
 if(local&&(!localGate||!['local','caravan'].includes(local.mode)))throw new RangeError('invalid local commerce policy')
 const carrierLinks=new Map(),linkCarrier=(a,b)=>{for(const [x,y] of [[a,b],[b,a]]){if(!carrierLinks.has(x.id))carrierLinks.set(x.id,new Set());carrierLinks.get(x.id).add(y.id)}}
 const reserveFor=t=>Math.ceil(ledger.population.get(t.id)*dailyEnergy*360)
 const forecast=new Map(policy?world.tiles.map(t=>[t.id,foodCommerceForecast(t,ledger.population.get(t.id),world.year,policy.forecastShare)]):[])
 const predictedNeed=(t,buffer)=>policy?foodCommerceNeed(buffer,food.get(t.id),forecast.get(t.id)):Math.max(0,buffer-food.get(t.id))
 // The need-only experiment suppresses buffer replenishment. The network
 // orders urgent needs first, but still permits ordinary reserve purchases.
 const demandFor=(t,buffer)=>policy?.mode==='need-aware'?predictedNeed(t,buffer):Math.max(0,buffer-food.get(t.id))
 const totalForecastNeed=()=>world.tiles.reduce((n,t)=>n+BigInt(predictedNeed(t,reserveFor(t))),0n)
 const initialForecastNeed=audit&&policy?totalForecastNeed():null
 const remainingCapacity=(a,b)=>{
  const k=pair(a.id,b.id)
  if(!edgeCaps.has(k)){
   const base=network?handling.edgeBase(a,b,physical===null?Number.MAX_SAFE_INTEGER:physical.get(k)??0):physical===null?1000000:physical.get(k)??0
   if(transportDemand)edgeBases.set(k,base)
   const computed=prototypeTransportCapacity(a,b,base,transportDemand?policy.perWorkingAgeKcal:0)
   edgeCaps.set(k,network&&physical!==null?Math.min(computed,physical.get(k)??0):computed)
  }
  const left=Math.max(0,edgeCaps.get(k)-(usedCapacity.get(k)??0))
  return network?Math.min(left,handling.routeLimit([a.id,b.id])):left
 }
 const goodsAuditStages=audit&&world.prototypeClassifiedFoodMarket?.seasonal?[]:null
 const markGoodsStage=name=>goodsAuditStages?.push({name,end:operations.length})
 const workerSavings=releaseWorkerSavings(world,ledger,{goods,operations,reserveFor,predictedNeed,priceQuotes});if(workerSavings)markGoodsStage('worker-savings-food-release')
 const warehouseMarket=createWarehouseMarket(world,ledger,{food,goods,operations,handling,remainingCapacity,usedCapacity,informalGate,reserveFor,predictedNeed,priceQuotes})
 const publicPlan=beginPublicFinance(world,{food,goods,operations,reserveFor,predictedNeed,priceQuotes,scale,beforeGrants:warehouseMarket?.procure})
 markGoodsStage('opening-public-and-procurement')
 const controlled=t=>t.effectiveControllerId===undefined||t.effectiveControllerId===t.legalOwnerId
 const feeFor=id=>(priceQuotes?.get(id)?.serviceQuote??1)*scale
 const informalSurplus=t=>informalSellable(food.get(t.id),forecast.get(t.id)??0,reserveFor(t),informal.protectedShare)
 const informalCapacity=(a,b)=>Math.min(remainingCapacity(a,b),Math.floor(edgeCaps.get(pair(a.id,b.id))*informal.handlingShare))
 const assess=(donor,recipient,capacity,details)=>{
  // Early communities may build a small food buffer instead of waiting
  // until acute shortage. Existing treaty/domestic rules remain unchanged.
  const buffer=t=>details.communityTrade?Math.ceil(reserveFor(t)*1.25):reserveFor(t)
  const surplus=details.informalTrade?informalSurplus(donor):Math.max(0,food.get(donor.id)-buffer(donor)),basicDemand=details.informalTrade?predictedNeed(recipient,reserveFor(recipient)):demandFor(recipient,buffer(recipient)),buyerNeed=predictedNeed(recipient,reserveFor(recipient)),demand=Math.max(basicDemand,classMarket?.premiumDemand(recipient.id,buyerNeed)??0)
  if(details.informalTrade)capacity=Math.min(capacity,informalCapacity(donor,recipient))
  const feeTiles=details.carrierFeeTiles??[],feeGoods=feeTiles.reduce((n,id)=>n+feeFor(id),0)
  const possible=Math.min(surplus,demand,capacity)
  const from='goods:'+recipient.id,to='goods:'+donor.id,transit='barter:'+donor.id
  // Identical guard order; the first-exit label is only an observation.
  const reason=!possible?(!surplus?'no-donor-food-surplus':!demand?'no-recipient-food-demand':!capacity?'no-transport-capacity':'invalid-food-flow'):!((goods.get(from)??0)>feeGoods)?'no-payment-goods':!goods.has(to)||feeTiles.some(id=>!goods.has('goods:'+id))?'missing-goods-destination':!ledger.inTransit.has(transit)?'missing-transit-account':null
  const payment=reason?{amount:0,goods:0}:classMarket?classMarket.direct(donor,recipient,{surplus,demand:basicDemand,buyerNeed,capacity,availableGoods:goods.get(from),feeGoods,transportQuote:details.informalTransportQuote??0}):priceQuotes?pricedFoodSettlement({surplus,demand,capacity,availableGoods:goods.get(from),feeGoods,baseLot:policy.maxKcalPerGoods,sellerPrice:(priceQuotes.get(donor.id).foodQuote+(details.informalTransportQuote??0))*scale,buyerPrice:priceQuotes.get(recipient.id).foodQuote*scale}):network?foodGoodsSettlement(surplus,demand,capacity,goods.get(from)-feeGoods,policy.maxKcalPerGoods):{amount:possible,goods:1}
  return {...payment,from,to,transit,reason:reason??payment.reason??null}
 }
 const exchange=(donor,recipient,capacity,details,route)=>{
  const mode=route.length>2?'transit':details.communityTrade?'community':details.domestic?'domestic':'international'
  const {amount,goods:payment,from,to,transit,reason,foodClass}=assess(donor,recipient,network?Math.min(capacity,handling.routeLimit(route)):capacity,details)
  if(reason){audit?.attempt(mode,reason);return false}
  audit?.attempt(mode,'exchanged')
  const typed=classMarket?{foodLots:oneFoodLot(foodClass,amount)}:{}
  operations.push({kind:'dispatchFood',from:donor.id,to:transit,amount,...typed},{kind:'deliverFood',from:transit,to:recipient.id,amount,...typed},{kind:'moveIndustrialStock',from,to,amount:payment})
  food.set(donor.id,food.get(donor.id)-amount);food.set(recipient.id,food.get(recipient.id)+amount);goods.set(from,goods.get(from)-payment);goods.set(to,goods.get(to)+payment)
  const carrierFees=(details.carrierFeeTiles??[]).map(tileId=>({tileId,goods:feeFor(tileId)}))
  for(const fee of carrierFees){const destination='goods:'+fee.tileId;operations.push({kind:'moveIndustrialStock',from,to:destination,amount:fee.goods});goods.set(from,goods.get(from)-fee.goods);goods.set(destination,goods.get(destination)+fee.goods)}
  if(network)handling.spend(route,amount)
  for(let i=1;i<route.length;i++){const key=pair(route[i-1],route[i]);usedCapacity.set(key,(usedCapacity.get(key)??0)+amount)}
  exchangedPairs.add(pair(donor.id,recipient.id))
  const {carrierFeeTiles,...publicDetails}=details
  if(classMarket)classMarket.record(donor.id,recipient.id,foodClass,amount,payment,payment+carrierFees.reduce((n,f)=>n+f.goods,0))
  exchanges.push({donor:donor.id,recipient:recipient.id,food:amount,goods:payment,...(classMarket?{foodClass}:{}),...publicDetails,...(carrierFees.length?{carrierFees}:{}),...(route.length>2?{routeTileIds:route}: {})})
  return true
 }
 // A treaty permits eligible reciprocal boundary edges, not only the first
 // representative edge between two sovereigns. Preserve legacy selection.
 const fullBorders=[]
 if(network&&physical===null)for(const a of world.tiles)for(const id of a.neighbors){const b=tileById.get(id);if(b&&a.id<id&&b.neighbors.includes(a.id)&&a.legalOwnerId&&b.legalOwnerId&&a.legalOwnerId!==b.legalOwnerId)fullBorders.push([pair(a.legalOwnerId,b.legalOwnerId),[a,b]])}
 const borders=physical===null?(network?fullBorders:[...neighbors(world)]):world.prototypeTransportLinks.map(link=>{const a=tileById.get(link.a),b=tileById.get(link.b);return a&&b&&a.legalOwnerId&&b.legalOwnerId&&a.legalOwnerId!==b.legalOwnerId?[pair(a.legalOwnerId,b.legalOwnerId),[a,b]]:null}).filter(Boolean)
 // Domestic exchange is a separate opt-in policy: only reciprocal adjacent
 // links inside the same effective sovereign, with the same physical capacity
 // and conserved settlement. International treaty routes retain priority.
 if(world.prototypeDomesticTrade===true){
  const activeIds=new Set(active(world).map(n=>n.id)),seen=new Set()
  for(const a of world.tiles)for(const id of a.neighbors){
   const b=tileById.get(id)
   if(!b||!b.neighbors.includes(a.id)||!a.legalOwnerId||a.legalOwnerId!==b.legalOwnerId||!activeIds.has(a.legalOwnerId))continue
   const key=pair(a.id,b.id)
   if(seen.has(key)||physical!==null&&!physical.has(key))continue
   seen.add(key);borders.push([null,[a,b]])
   if(controlled(a)&&controlled(b)){if(!domesticLinks.has(a.id))domesticLinks.set(a.id,[]);if(!domesticLinks.has(b.id))domesticLinks.set(b.id,[]);domesticLinks.get(a.id).push(b);domesticLinks.get(b.id).push(a)}
  }
 }
 // Before formal sovereignty, reciprocal neighbors may exchange through
 // existing local institutions. No territorial authority is inferred.
 if(world.prototypeCommunityTrade===true){
  const communities=new Set((world.entities.institutions??[]).filter(x=>x.kind==='prototype-community').map(x=>x.tileId))
  const eligible=t=>t.legalOwnerId===null&&t.effectiveControllerId===null&&communities.has(t.id)&&ledger.population.get(t.id)>0&&t.annualSocial?.government?.institutionTrust>=.5
  for(const a of world.tiles){
   const oldEligible=eligible(a)
   if(!oldEligible){if(audit)audit.communityTile(a.legalOwnerId!==null?'has-sovereign':a.effectiveControllerId!==null?'control-mismatch':!communities.has(a.id)?'no-community':!(ledger.population.get(a.id)>0)?'no-population':'institutional-trust');if(!local)continue}
   else audit?.communityTile('eligible')
   for(const id of a.neighbors){
    const b=tileById.get(id)
    if(!b||a.id>=id||!b.neighbors.includes(a.id)||physical!==null&&!physical.has(pair(a.id,b.id)))continue
    if(oldEligible&&eligible(b))borders.push(['community-exchange',[a,b]])
    else if(local&&localGate(a,b)==='permitted')borders.push(['local-compact',[a,b]])
   }
  }
 }
 // Within the authorized route queue, acute predicted need takes precedence.
 // Sort once using opening forecasts; no fictional purchases are inserted.
 if(policy){const severity=t=>{const reserve=reserveFor(t);return reserve?predictedNeed(t,reserve)/reserve:0},scores=new Map(world.tiles.map(t=>[t.id,severity(t)]))
  const priority=k=>k===null?1:(k==='community-exchange'||k==='local-compact')?2:0
  const spread=([, [a,b]])=>priceQuotes?Math.abs(priceQuotes.get(a.id).foodQuote-priceQuotes.get(b.id).foodQuote):0
  borders.sort((x,y)=>priority(x[0])-priority(y[0])||spread(y)-spread(x)||Math.max(scores.get(y[1][0].id),scores.get(y[1][1].id))-Math.max(scores.get(x[1][0].id),scores.get(x[1][1].id))||pair(...x[1].map(t=>t.id)).localeCompare(pair(...y[1].map(t=>t.id))))}
 const describeBorder=(k,a,b)=>{
  // The legal owner's existing barter agreement does not authorize trade through occupied territory.
  // Separate humanitarian or controller-authorized routes are not represented here.
  const domestic=k===null,compact=k==='local-compact',community=k==='community-exchange'||compact,relation=domestic||community?null:relations.get(k)
  const mode=domestic?'domestic':community?'community':'international'
  const reason=warPairs.has(k)?'active-war':[a,b].some(t=>t.effectiveControllerId!==undefined&&t.effectiveControllerId!==t.legalOwnerId)?'control-mismatch':!domestic&&!community&&!relation?.treatyId?'no-treaty':null
  const details={treatyId:relation?.treatyId??null,...(domestic?{domestic:true,sovereignId:a.legalOwnerId}:community?{communityTrade:true,...(compact?{localCompact:true,frontierTrade:a.legalOwnerId!==null||b.legalOwnerId!==null}:{})}:{})}
  return {mode,reason,details}
 }
 const informalBorders=[]
 if(informal)for(const a of world.tiles)for(const id of a.neighbors){
  const b=tileById.get(id);if(!b||a.id>=id||!b.neighbors.includes(a.id)||physical!==null&&!physical.has(pair(a.id,b.id)))continue
  const gate=informalGate(a,b);informalBorders.push({a,b,gate})
 }
 const informalDetails=(donor,recipient,gate)=>({...gate.details,informalTrade:true,informalFoodQuote:priceQuotes.get(donor.id).foodQuote,informalTransportQuote:informalTransportQuote(donor,recipient,priceQuotes.get(donor.id).foodQuote,priceQuotes.get(recipient.id).foodQuote,policy.distanceKmScale,informal.transportRate*transportEffortWeight(world,donor,recipient)/transportEffortScale(world))})
 if(informal)informalBorders.sort((x,y)=>Math.abs(priceQuotes.get(y.a.id).foodQuote-priceQuotes.get(y.b.id).foodQuote)-Math.abs(priceQuotes.get(x.a.id).foodQuote-priceQuotes.get(x.b.id).foodQuote)||pair(x.a.id,x.b.id).localeCompare(pair(y.a.id,y.b.id)))
 if(caravan)for(const [k,[a,b]] of borders){const d=describeBorder(k,a,b);if(!d.reason&&(d.details.domestic||d.details.communityTrade))linkCarrier(a,b)}
 const merchantPaths=t=>caravan?localCaravanPaths(t,carrierLinks,tileById,local.maxHops,remainingCapacity):[]
 const carrierDetails=path=>({treatyId:null,communityTrade:true,merchantTransit:true,carrierFeeTiles:path.slice(1,-1)})
 if(audit&&network)audit.openingAccess=observeOpeningFoodAccess({world,ledger,reserveFor,borders,domesticLinks,describeBorder,remainingCapacity,routeLimit:handling.routeLimit,assess,localGate,merchantPaths:caravan?merchantPaths:null,carrierDetails,merchantNeed:t=>predictedNeed(t,reserveFor(t)),pricedDomesticCarrier:!!priceQuotes&&caravan,informalBorders,informalDetails,informalSurplus:informal?informalSurplus:null,maxHops:caravan?local.maxHops:2})
 for(const [k,[a,b]] of borders){
  const {mode,reason,details}=describeBorder(k,a,b)
  if(reason){
   audit?.route(mode,reason)
   // Counterfactual observation at this instant only. Never execute or
   // reserve capacity for a politically excluded direction.
   if(audit)for(const [donor,recipient] of [[a,b],[b,a]])if(!assess(donor,recipient,remainingCapacity(a,b),details).reason)audit.excluded(mode,reason)
   continue
  }
  audit?.route(mode,'permitted')
  for(const [donor,recipient] of [[a,b],[b,a]])exchange(donor,recipient,remainingCapacity(a,b),details,[donor.id,recipient.id])
 }
 // Residual one-edge household deliveries. No registered carrier is
 // created, and no formal route capacity or earlier payment can be reused.
 if(informal)for(const {a,b,gate} of informalBorders){
  if(gate.reason||exchangedPairs.has(pair(a.id,b.id)))continue
  audit?.route(gate.mode,'informal-permitted')
  for(const [donor,recipient] of [[a,b],[b,a]]){
   if(exchangedPairs.has(pair(a.id,b.id)))break
   exchange(donor,recipient,informalCapacity(a,b),informalDetails(donor,recipient,gate),[donor.id,recipient.id])
  }
 }
 // Buyer-funded corridor orders compete for the same residual edge and
 // handling budgets. No separate registered carrier or unsecured loan.
 const corridorEarners=new Set()
 if(corridor){
  const links=new Map(),link=(a,b)=>{if(!links.has(a.id))links.set(a.id,new Set());links.get(a.id).add(b.id)}
  for(const {a,b,gate} of informalBorders)if(!gate.reason){link(a,b);link(b,a)}
  const lifetime=new Map(),priorLifetime=id=>lifetime.get(id)??tileById.get(id).regionalPriceEvidence?.lifetimeCorridorFreightGoods??0
  const basicNeed=t=>predictedNeed(t,reserveFor(t)),hasDemand=t=>Math.max(basicNeed(t),classMarket?.premiumDemand(t.id,basicNeed(t))??0),goodsAvailable=t=>goods.get('goods:'+t.id)??0
  const offerPrices=classMarket?(a,b)=>classMarket.offers(a,b,{surplus:informalSurplus(a),demand:basicNeed(b),buyerNeed:basicNeed(b),availableGoods:goodsAvailable(b)}):undefined
  const stats={},candidates=corridorCandidates({world,by:tileById,links,quotes:priceQuotes,settings:corridor,remainingCapacity,hasSupply:informalSurplus,hasDemand,goodsAvailable,distanceScale:policy.distanceKmScale,stats,offerPrices})
  // Opt-in bounded route diagnostics. Capture the same residual stock, quotes,
  // and handling limits the real planner uses; never reserve or pay in a probe.
  const wanted=audit?.corridorTracePaths,observed=wanted?new Map():null
  const trace=wanted?{paths:[],settlements:[],settlementCount:0}:null
  const routeInfo=path=>{
   const donor=tileById.get(path[0]),buyer=tileById.get(path.at(-1))
   const edgeRoom=path.slice(1).map((b,i)=>{const a=path[i],admitted=links.get(a)?.has(b)??false;return {a,b,admitted,remainingKcal:admitted?remainingCapacity(tileById.get(a),tileById.get(b)):0}})
   const handlingKcal=handling.routeLimit(path),capacity=Math.min(handlingKcal,...edgeRoom.map(e=>e.remainingKcal))
   const surplus=informalSurplus(donor),need=hasDemand(buyer),budget=goodsAvailable(buyer)
   const freight=corridorFreightQuotes(path,tileById,priceQuotes,corridor,policy.distanceKmScale),freightQuote=freight.reduce((n,x)=>n+x.quote,0)
   const offers=offerPrices?offerPrices(donor,buyer):[{index:null,surplus,demand:need,sourcePrice:priceQuotes.get(donor.id).foodQuote,buyerPrice:priceQuotes.get(buyer.id).foodQuote}]
   const prices=offers.map(o=>({...o,landedPrice:o.sourcePrice+freightQuote,margin:o.buyerPrice-o.sourcePrice-freightQuote}))
   const pairUsed=exchangedPairs.has(pair(donor.id,buyer.id))
   const reason=pairUsed?'pair-already-traded':path.length-1>corridor.maxHops?'hop-limit':edgeRoom.some(e=>!e.admitted)?'route-not-admitted':new Set(path.map(id=>tileById.get(id).legalOwnerId).filter(x=>x!==null)).size>1?'multiple-sovereigns':!surplus?'no-sellable-stock':!need?'no-demand':budget<2?'no-budget':!capacity?'no-capacity':!prices.length?'no-eligible-food-offer':prices.every(o=>o.margin<=0)?'no-landed-margin':null
   return {sourceStockKcal:food.get(donor.id),sellableKcal:surplus,buyerNeedKcal:need,buyerGoods:budget/scale,handlingKcal,capacityKcal:capacity,edgeRoom,freightQuote,offers:prices,reason}
  }
  if(wanted){
   if(!Array.isArray(wanted)||wanted.length>8)throw RangeError('corridor trace paths')
   for(const path of wanted){
    if(!Array.isArray(path)||path.length<3||path.length>5||new Set(path).size!==path.length||path.some(id=>!tileById.has(id)))throw RangeError('corridor trace path')
    const k=JSON.stringify(path),entry={path:[...path],before:routeInfo(path),candidateRanks:[],attempts:[]}
    if(observed.has(k))throw RangeError('duplicate corridor trace path')
    observed.set(k,entry);trace.paths.push(entry)
   }
   for(const [i,c] of candidates.entries()){const entry=observed.get(JSON.stringify(c.path));if(entry)entry.candidateRanks.push({rank:i+1,foodClass:c.foodClass??null,margin:c.margin})}
  }
  const growthSignals=transportDemand?new Map():null
  let settled=0,attempts=0,paymentRejected=0,capacityRejected=0,stockRejected=0
  for(const [rank,c] of candidates.entries()){
   const {path}=c,donor=tileById.get(path[0]),buyer=tileById.get(path.at(-1))
   const entry=observed?.get(JSON.stringify(path)),observation=entry?{rank:rank+1,foodClass:c.foodClass??null,...routeInfo(path)}:null
   const record=reason=>{if(observation)entry.attempts.push({...observation,outcome:reason})}
   const key=pair(donor.id,buyer.id);if(exchangedPairs.has(key)){record('pair-already-traded');continue}
   let capacity=handling.routeLimit(path)
   for(let i=1;i<path.length;i++)capacity=Math.min(capacity,remainingCapacity(tileById.get(path[i-1]),tileById.get(path[i])))
   const offer=classMarket?offerPrices(donor,buyer).find(x=>x.index===c.foodClass):null
   if(classMarket&&!offer){stockRejected++;record('food-offer-no-longer-eligible');continue}
   const settlementInput={surplus:offer?.surplus??informalSurplus(donor),demand:offer?.demand??hasDemand(buyer),capacity,availableGoods:goodsAvailable(buyer),baseLot:policy.maxKcalPerGoods,sourcePrice:(offer?.sourcePrice??c.sourcePrice)*scale,buyerPrice:(offer?.buyerPrice??c.buyerPrice)*scale,freight:c.freight.map(f=>({...f,quote:f.quote*scale}))}
   const payment=corridorSettlement(settlementInput)
   if(growthSignals){
    const possible=corridorSettlement({...settlementInput,capacity:Math.min(settlementInput.surplus,settlementInput.demand)})
    const missed=Math.max(0,(possible?.food??0)-(payment?.food??0))
    if(missed>0&&possible.food>capacity){
     for(let i=1;i<path.length-1;i++){const id=path[i],keys=[pair(path[i-1],id),pair(id,path[i+1])]
      // Only a local operational bottleneck below the existing physical
      // and labor/distance ceiling can be improved by these facilities.
      if(!keys.some(k=>edgeCaps.get(k)<edgeBases.get(k)&&edgeCaps.get(k)-(usedCapacity.get(k)??0)<=capacity))continue
      let m=growthSignals.get(id);if(!m)growthSignals.set(id,m=new Map());m.set(key,Math.max(m.get(key)??0,missed))
     }
    }
   }
   attempts++;if(!payment){if(!capacity){capacityRejected++;record('no-capacity')}else if(!informalSurplus(donor)||!hasDemand(buyer)){stockRejected++;record('no-stock-or-demand')}else{paymentRejected++;record('settlement-rejected')}continue}
   if(!goods.has('goods:'+donor.id)||path.slice(0,-1).some(id=>!ledger.inTransit.has('barter:'+id))||payment.receipts.some(r=>!goods.has('goods:'+r.tileId)||!goods.has(roadFundId(r.tileId)))){record('missing-ledger-account');continue}
   if(observation){observation.foodKcal=payment.food;observation.paymentGoods=payment.buyerGoods/scale;record('settled')}
   if(trace){trace.settlementCount++;if(trace.settlements.length<64)trace.settlements.push({rank:rank+1,path:[...path],foodKcal:payment.food,paymentGoods:payment.buyerGoods/scale})}
   const quantity=payment.food,from='goods:'+buyer.id
   const pay=(to,amount)=>{if(!amount)return;operations.push({kind:'moveIndustrialStock',from,to,amount});goods.set(from,goods.get(from)-amount);goods.set(to,goods.get(to)+amount)}
   // Sequential, fully funded physical forwarding; intermediate food stock
   // nets to zero, but both incident handling budgets are spent.
   for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],transit='barter:'+a
    const typed=classMarket?{foodLots:oneFoodLot(c.foodClass,quantity)}:{}
    operations.push({kind:'dispatchFood',from:a,to:transit,amount:quantity,...typed},{kind:'deliverFood',from:transit,to:b,amount:quantity,...typed})
    const k=pair(a,b);usedCapacity.set(k,(usedCapacity.get(k)??0)+quantity)
   }
   food.set(donor.id,food.get(donor.id)-quantity);food.set(buyer.id,food.get(buyer.id)+quantity)
   handling.spend(path,quantity);pay('goods:'+donor.id,payment.goods)
   const receipts=payment.receipts.map(r=>{
    const a=corridor.allocation==='food-first'?{lifetime:priorLifetime(r.tileId)+r.freightGoods,roadGoods:0}:freightFundAllocation(priorLifetime(r.tileId),r.freightGoods,corridor.roadShare);lifetime.set(r.tileId,a.lifetime)
    pay(roadFundId(r.tileId),a.roadGoods);pay('goods:'+r.tileId,r.freightGoods-a.roadGoods+r.marginGoods)
    corridorEarners.add(r.tileId);return {...r,freightQuote:r.freightQuote/scale,roadGoods:a.roadGoods,lifetimeFreightGoods:a.lifetime}
   })
   if(goods.get(from)<0)throw RangeError('unfunded corridor order')
   exchangedPairs.add(key);settled++;audit?.attempt('transit','exchanged')
   if(classMarket)classMarket.record(donor.id,buyer.id,c.foodClass,quantity,payment.goods,payment.buyerGoods)
   exchanges.push({donor:donor.id,recipient:buyer.id,food:quantity,goods:payment.goods,...(classMarket?{foodClass:c.foodClass}:{}),corridorTrade:true,buyerGoods:payment.buyerGoods,corridorReceipts:receipts,routeTileIds:path,treatyId:null,communityTrade:true})
  }
  if(growthSignals)for(const [id,m] of growthSignals)transportDemand.set(id,[...m.values()].reduce((n,v)=>Math.min(Number.MAX_SAFE_INTEGER,n+v),0))
  if(trace){for(const entry of trace.paths)entry.after=routeInfo(entry.path);audit.corridorTrace=trace}
  if(audit)audit.corridor={...stats,candidates:candidates.length,attempts,settled,paymentRejected,capacityRejected,stockRejected}
 }
 // Corridors can finance household purchases in the same year, not merely
 // next year. Only newly earning intermediate buyers, unused pairs and
 // residual handling capacity; a second shipment never repeats a pair.
 if(corridorEarners.size)for(const {a,b,gate} of informalBorders){
  if(gate.reason||exchangedPairs.has(pair(a.id,b.id)))continue
  for(const [donor,recipient] of [[a,b],[b,a]]){
   if(exchangedPairs.has(pair(a.id,b.id)))break
   if(corridorEarners.has(recipient.id))exchange(donor,recipient,informalCapacity(a,b),informalDetails(donor,recipient,gate),[donor.id,recipient.id])
  }
 }
 // Bounded two-edge routing: no global shortest-path search. Direct exchanges
 // take priority; only same-sovereign, controlled links can carry transit.
 // Each leg consumes its residual annual food capacity, without intermediate
 // stock creation. The existing atomic dispatch/delivery settles endpoints.
 for(const [id,links] of domesticLinks){
  const donor=tileById.get(id)
  if(food.get(id)<=reserveFor(donor)){audit?.transitDonor('no-donor-food-surplus');continue}
  audit?.transitDonor('has-surplus')
  const adjacent=new Set(links.map(t=>t.id))
  for(const middle of links){
   if(food.get(id)<=reserveFor(donor))break
   if(!remainingCapacity(donor,middle))continue
   for(const recipient of domesticLinks.get(middle.id)??[]){
    if(recipient===donor||adjacent.has(recipient.id)||exchangedPairs.has(pair(id,recipient.id))||demandFor(recipient,reserveFor(recipient))===0)continue
    const capacity=Math.min(remainingCapacity(donor,middle),remainingCapacity(middle,recipient))
    if(capacity)exchange(donor,recipient,capacity,{treatyId:null,domestic:true,sovereignId:donor.legalOwnerId,...(priceQuotes&&caravan?{merchantTransit:true,carrierFeeTiles:[middle.id]}:{})},[id,middle.id,recipient.id])
    if(food.get(id)<=reserveFor(donor)||!remainingCapacity(donor,middle))break
   }
  }
 }
 // A paid merchant service is a distinct last-resort route. Direct and
 // legacy domestic two-edge exchange retain priority. Restrict the search
 // to needy buyers that can pay at least one seller and a carrier.
 if(caravan){
  const deficit=t=>predictedNeed(t,reserveFor(t)),buyers=world.tiles.filter(t=>deficit(t)>0&&(goods.get('goods:'+t.id)??0)>scale).sort((a,b)=>(priceQuotes?priceQuotes.get(b.id).foodQuote-priceQuotes.get(a.id).foodQuote:0)||deficit(b)-deficit(a)||a.id.localeCompare(b.id))
  for(const recipient of buyers){
   if(!deficit(recipient)||(goods.get('goods:'+recipient.id)??0)<=scale)continue
   for(const path of merchantPaths(recipient)){
    const donor=tileById.get(path[0]),details=carrierDetails(path)
    if(exchangedPairs.has(pair(donor.id,recipient.id))||food.get(donor.id)<=Math.ceil(reserveFor(donor)*1.25))continue
    let capacity=Math.min(handling.routeLimit(path),deficit(recipient))
    for(let i=1;i<path.length;i++)capacity=Math.min(capacity,remainingCapacity(tileById.get(path[i-1]),tileById.get(path[i])))
    if(capacity)exchange(donor,recipient,capacity,details,path)
    if(!deficit(recipient)||(goods.get('goods:'+recipient.id)??0)<=scale)break
   }
  }
 }
 markGoodsStage('opening-private-commerce')
 finishPublicFinance(world,publicPlan,{food,goods,operations,reserveFor,predictedNeed,handling,remainingCapacity,usedCapacity,domesticLinks})
 markGoodsStage('public-finance-finish')
 warehouseMarket?.releasePrivate()
 markGoodsStage('warehouse-private-release')
 const venturePlan=planMerchantVentures(world,ledger,{food,goods,operations,handling,remainingCapacity,usedCapacity,informalGate,reserveFor,predictedNeed,priceQuotes,dailyEnergy,groups})
 markGoodsStage('merchant-ventures')
 warehouseMarket?.restock()
 warehouseMarket?.reserveNext(publicPlan)
 const warehousePlan=warehouseMarket?.finish()
 markGoodsStage('warehouse-restock-and-reserve')
 if(audit&&policy)audit.commerce={mode:policy.mode,forecastDeficitBefore:initialForecastNeed.toString(),forecastDeficitAfter:totalForecastNeed().toString(),...(network?{handlingBudget:[...handling.budgets.values()].reduce((n,v)=>n+BigInt(v),0n).toString(),handlingUsed:[...handling.used.values()].reduce((n,v)=>n+BigInt(v),0n).toString()}: {})}
 // The opening informal quota remains unchanged. At harvest, an opt-in
 // market can use residual ordinary road/handling capacity. Temporary crews
 // still retain their separate labor budget and the physical edge cap.
 const harvestRoom=(a,b)=>{const left=remainingCapacity(a,b);return world.prototypeFlexibleHarvest?left:Math.min(left,Math.max(0,Math.floor(edgeCaps.get(pair(a.id,b.id))*informal.handlingShare)-(usedCapacity.get(pair(a.id,b.id))??0)))}
 const harvestEdges=world.prototypeClassifiedFoodMarket?.seasonal?informalBorders.filter(({gate})=>!gate.reason).map(({a,b,gate})=>({a:a.id,b:b.id,details:gate.details,capacity:harvestRoom(a,b)})).filter(x=>x.capacity>0):null
 // Include exhausted and legally/physically excluded reciprocal borders only
 // for observation. The executable harvestEdges and its ordering are unchanged.
 const harvestAuditEdges=audit&&harvestEdges?world.tiles.flatMap(a=>a.neighbors.flatMap(id=>{
  const b=tileById.get(id);if(!b||a.id>=id||!b.neighbors.includes(a.id))return []
  const gate=informalGate(a,b)
  if(gate.reason)return [{a:a.id,b:b.id,reason:gate.reason,edgeRoom:0}]
  remainingCapacity(a,b)
  return [{a:a.id,b:b.id,reason:null,edgeRoom:world.prototypeFlexibleHarvest?harvestRoom(a,b):Math.max(0,Math.floor(edgeCaps.get(pair(a.id,b.id))*informal.handlingShare)-(usedCapacity.get(pair(a.id,b.id))??0))}]
 })):null
 const harvestAuditHandling=harvestAuditEdges?new Map(world.tiles.map(t=>[t.id,handling.remaining(t.id)])):null
 const harvestHandling=harvestEdges?new Map(harvestEdges.flatMap(({a,b})=>[[a,handling.remaining(a)],[b,handling.remaining(b)]])):null
 const temporaryCargoEdges=world.prototypeTemporaryCargo?informalBorders.filter(({gate})=>!gate.reason).map(({a,b,gate})=>{
  const k=pair(a.id,b.id),ordinaryRoom=Math.max(0,Math.min(remainingCapacity(a,b),Math.floor(edgeCaps.get(k)*informal.handlingShare)-(usedCapacity.get(k)??0)))
  const physicalLimit=physical===null?handling.edgeBase(a,b,Number.MAX_SAFE_INTEGER):physical.get(k)??0
  return {a:a.id,b:b.id,details:gate.details,physicalLimit,used:usedCapacity.get(k)??0,ordinaryRoom,difficulty:1+commerceDistanceKm(a,b)/policy.distanceKmScale}
 }):null
 return {operations,exchanges,food,...(temporaryCargoEdges?{temporaryCargoEdges,cargoLots:classMarket.stockSnapshot()}:{}),...(workerSavings?{workerSavings}:{}),...(transportDemand?{transportDemand}:{}),...(harvestEdges?{harvestEdges,harvestHandling}:{}),...(harvestAuditEdges?{harvestAuditEdges,harvestAuditHandling}:{}) ,...(goodsAuditStages?{goodsAuditStages}:{}),...(classMarket?{classifiedFoodRows:classMarket.rows}:{}),...(warehousePlan?{warehousePlan}:{}),...(venturePlan?{venturePlan}:{}),...(publicPlan?{publicPlan}:{}),...(priceQuotes?{priceQuotes}:{})}
}
const expectedEffects=Object.freeze({'WL-SM-12-TREATY':'propose-treaty','WL-SM-11-INTEGRATION':'propose-integration','WL-SM-13-WAR':'propose-war','WL-SM-11-INDEPENDENCE-MOVEMENT':'propose-independence-movement','WL-SM11-INDEPENDENCE-ESTABLISHMENT':'propose-independent-state'})
const select=(w,id,laws)=>selectCompetingProposal({candidates:laws.map(l=>{
 if(!Object.hasOwn(expectedEffects,l.lawId))throw Error('unregistered international execution effect')
 return {...l,subjectId:id,expectedEffect:expectedEffects[l.lawId]}
}),years:1,uniform:draw(w.seed,w.year,id,'international')}).selected
function connected(tiles,ids){const by=tiles instanceof Map?tiles:new Map(tiles.map(t=>[t.id,t])),s=new Set(ids),q=[ids[0]],seen=new Set(q);for(let i=0;i<q.length;i++)for(const n of by.get(q[i]).neighbors)if(s.has(n)&&!seen.has(n)&&by.get(n).neighbors.includes(q[i])){seen.add(n);q.push(n)}return seen.size===ids.length}
function merge(w,a,b,law,index){
 const ids=[...a.tileIds,...b.tileIds].sort()
 if(!connected(index?.tiles??w.tiles,ids))return false
 const g=index?index.governments.get(b.governmentId):w.entities.governments.find(x=>x.id===b.governmentId)
 if(!g||g.status!=='active')throw Error('missing absorbed government')
 b.status='absorbed';b.absorbedBy=a.id;b.endedYear=w.year;g.status='ended';g.endedYear=w.year
 a.tileIds=ids
 for(const id of b.tileIds){const t=index?index.tiles.get(id):w.tiles.find(t=>t.id===id);t.legalOwnerId=a.id;t.effectiveControllerId=a.id}
 record(w,'state-integrated',[a.id,b.id],law,{preservedPredecessor:true},index)
 return true
}
// Scope: bilateral neighbors, peaceful accession, secession after a separate
// movement, abstract conflict and negotiated ceasefire. No combat casualties,
// annexation by war, or automatic political/religious conversion.
export function applyPrototypeInternational(world,exchanges=[],{warEffects=false}={}){
 const w=world,relations=(w.internationalRelations??=[]),wars=(w.entities.wars??=[]),treaties=(w.entities.treaties??=[]),movements=(w.independenceMovements??=[])
 const index={tiles:new Map(w.tiles.map(t=>[t.id,t])),order:new Map(w.tiles.map((t,i)=>[t.id,i])),nations:new Map((w.entities.nations??[]).map(n=>[n.id,n])),governments:new Map((w.entities.governments??[]).map(g=>[g.id,g])),eventIds:new Set(w.annualChronicle.map(e=>e.eventId))}
 for(const x of exchanges)record(w,'barter-exchange',[x.donor,x.recipient],{lawId:x.temporaryCargo?'prototype-temporary-cargo':x.corridorTrade?'prototype-funded-corridor-order':x.informalTrade?'prototype-adjacent-household-delivery':x.merchantTransit?'prototype-paid-carrier-barter':x.localCompact?'prototype-local-compact-barter':x.communityTrade?'prototype-community-barter':x.domestic?'prototype-domestic-barter':'WL-SM-12-TREATY'},x,index)
 // Record only neighbors existing at opening of this phase. Each state may
 // participate in at most one territorial transition per year.
 const used=new Set(),by=new Map(active(w).map(n=>[n.id,n])),tileById=index.tiles,tileOrder=index.order,relationById=new Map(relations.map(r=>[r.id,r]))
 for(const [key,[ta,tb]] of neighbors(w)){
  const a=by.get(ta.legalOwnerId),b=by.get(tb.legalOwnerId)
  if(!a||!b||a.status!=='active'||b.status!=='active'||used.has(a.id)||used.has(b.id))continue
  const aa=a.tileIds.map(id=>tileById.get(id)),bb=b.tileIds.map(id=>tileById.get(id))
  const pa=avg(aa,t=>t.annualSocial.prosperity),pb=avg(bb,t=>t.annualSocial.prosperity),leg=avg([...aa,...bb],t=>t.annualSocial.government.performanceLegitimacy)
  let r=relationById.get(key);if(!r){r={id:key,parties:[a.id,b.id].sort(),value:0,treatyId:null};relations.push(r);relationById.set(key,r)}
  const war=wars.find(x=>x.pairId===key&&x.status==='active')
  r.value=configuredDiplomaticProjection({drivers:{threatsA:[0],threatsB:[0],ideology:1-Math.abs(pa-pb),religion:0,economicDependency:r.treatyId?.5:0,grievance:war?1:0,gratitude:0},weights:{commonThreat:0,ideology:.35,religion:0,economicDependency:.3,grievance:1,gratitude:0},baseline:-.15,min:-1,max:1,current:r.value,eventRate:0,years:1}).value
  if(war){
   for(const t of [...aa,...bb]){if(!warEffects)t.annualSocial.fatigue=configuredWarFatigue({current:t.annualSocial.fatigue,accumulation:.1,recovery:0,years:1});t.annualSocial.peace=0}
   const fatigue=avg([...aa,...bb],t=>t.annualSocial.fatigue)
   const accepted=draw(w.seed,w.year,key,'peace-a')<fatigue&&draw(w.seed,w.year,key,'peace-b')<fatigue
   // An independently accepted negotiated boundary adjustment, not a battle
   // outcome or automatic annexation. Original-state losses require actual
   // occupation and a connected surviving state. No two-original-state cession.
   let concession=null
   if(warEffects&&accepted&&!used.has(a.id)&&!used.has(b.id)){
    const fa=avg(aa,t=>t.annualSocial.fatigue),fb=avg(bb,t=>t.annualSocial.fatigue)
    const [loser,winner,border]=fa>fb?[a,b,ta]:[b,a,tb]
    if((!loser.originalCivilizationId||border.effectiveControllerId===winner.id)&&(!winner.originalCivilizationId||!loser.originalCivilizationId)&&(border.effectiveControllerId===loser.id||border.effectiveControllerId===winner.id&&(w.entities.occupations??[]).some(o=>o.status==='active'&&o.warId===war.id&&o.tileId===border.id))&&Math.abs(fa-fb)>.2&&loser.tileIds.length>1&&connected(tileById,loser.tileIds.filter(id=>id!==border.id))&&draw(w.seed,w.year,key,'boundary-consent')<.25)concession={loser,winner,border}
   }
   const law=evaluatePeaceTerms({warId:war.id,terms:[{id:'ceasefire',domain:'military'},...(concession?[{id:'mutual-boundary-adjustment',domain:'territory'}]:[])],conditions:gate('mutual-acceptance',accepted)})
   if(law.eligible&&law.effects.includes('propose-peace-terms')){
    endPrototypeOccupations(w,war,concession?.border.id??null)
    war.status='ended';war.endedYear=w.year
    if(concession){const {loser,winner,border}=concession;loser.tileIds=loser.tileIds.filter(id=>id!==border.id);winner.tileIds=[...winner.tileIds,border.id].sort();border.legalOwnerId=winner.id;border.effectiveControllerId=winner.id;used.add(loser.id);used.add(winner.id);record(w,'peace-boundary-changed',[loser.id,winner.id,border.id],law,{warId:war.id},index)}
    recordPrototypeLiberationOutcomes(w,war)
    record(w,'peace-concluded',[a.id,b.id],law,{warId:war.id,territoryChanged:!!concession},index)
   }else if(warEffects&&!used.has(a.id)&&!used.has(b.id)){
    if(considerPrototypeOccupation(w,war,a,b,ta,tb,avg(aa,t=>t.annualSocial.fatigue),avg(bb,t=>t.annualSocial.fatigue))){used.add(a.id);used.add(b.id)}
   }
   continue
  }
  const benefit=1-Math.abs(pa-pb),cost=.2,risk=bounded(-r.value)
  const utility=treatyUtility(benefit,cost,risk)
  const acceptA=draw(w.seed,w.year,key,'accept-a')<bounded((utility+1)/2),acceptB=draw(w.seed,w.year,key,'accept-b')<bounded((utility+1)/2)
  const treaty=evaluateDiplomacy('TREATY',{factors:{benefit,cost,risk},conditions:gate('mutual-consent',!r.treatyId&&acceptA&&acceptB&&utility>0),hazardPerYear:.1})
  const integration=evaluateIntegrationDynasty('INTEGRATION',{factors:{integrationUtility:utility},conditions:gate('peaceful-neighbors',!(a.originalCivilizationId&&b.originalCivilizationId)&&r.value>0&&!!r.treatyId&&!wars.some(x=>x.status==='active'&&(x.parties.includes(a.id)||x.parties.includes(b.id)))),required:{qualification:true,memberApproval:acceptB,domesticRatification:acceptA},routes:['economic'],hazardPerYear:rate(configuredIntegrationProbability({eligible:true,utility,base:.025,years:1}))})
  const crisis=bounded(1-leg),warLaw=evaluateDiplomacy('WAR',{factors:{diplomaticCrisis:risk,politicalDemand:crisis,negotiationFailure:Number(!acceptA&&!acceptB),warCost:cost,domesticSupport:crisis,leaderJudgment:risk},conditions:gate('unresolved-crisis',r.value<0&&crisis>.5&&!acceptA&&!acceptB),hazardPerYear:.05*crisis})
  const chosen=select(w,key,[treaty,integration,warLaw]);if(!chosen)continue
  if(chosen.lawId===treaty.lawId){const id=uid('treaty',key,w.year);treaties.push({id,parties:r.parties,kind:'barter',formedYear:w.year,status:'active'});r.treatyId=id;record(w,'treaty-formed',[a.id,b.id],treaty,{treatyId:id},index)}
  else if(chosen.lawId===integration.lawId){const [survivor,absorbed]=b.originalCivilizationId?[b,a]:[a,b];if(merge(w,survivor,absorbed,integration,index)){used.add(a.id);used.add(b.id);for(const t of treaties)if(t.status==='active'&&t.parties.includes(absorbed.id)){t.status='ended';t.endedYear=w.year}for(const rel of relations)if(rel.parties.includes(absorbed.id))rel.treatyId=null}}
  else{const id=uid('war',key,w.year);const newWar={id,pairId:key,parties:r.parties,startYear:w.year,status:'active'};registerPrototypeLiberationObjectives(w,newWar);wars.push(newWar);if(r.treatyId){const t=treaties.find(t=>t.id===r.treatyId);if(t){t.status='ended';t.endedYear=w.year}r.treatyId=null}for(const t of [...aa,...bb])t.annualSocial.peace=0;record(w,'war-started',[a.id,b.id],warLaw,{warId:id},index)}
 }
 // A movement must predate establishment; only connected residual states.
 for(const n of active(w)){
  if(used.has(n.id)||n.tileIds.length<2||wars.some(x=>x.status==='active'&&x.parties.includes(n.id)))continue
  const t=n.tileIds.map(id=>tileById.get(id)).sort((a,b)=>tileOrder.get(a.id)-tileOrder.get(b.id)).find(t=>connected(tileById,n.tileIds.filter(id=>id!==t.id)))
  if(!t)continue
  const p=t.annualSocial,grievance=1-p.government.performanceLegitimacy
  let m=movements.find(x=>x.tileId===t.id&&x.parentStateId===n.id&&x.status==='active')
  if(!m){
   const law=evaluateIntegrationDynasty('INDEPENDENCE-MOVEMENT',{conditions:gate('local-grievance',grievance>.5),factors:{grievance,identity:p.identity,organization:p.social[0],opportunity:.5,satisfaction:1-grievance,mediation:p.government.institutionTrust},hazardPerYear:configuredSeparationHazard({eligible:true,base:.06,drivers:[grievance,p.identity,p.social[0],.5,1-grievance,p.government.institutionTrust],weights:Array(6).fill(1)})})
   if(select(w,t.id,[law])){m={id:uid('movement',t.id,w.year),tileId:t.id,parentStateId:n.id,formedYear:w.year,status:'active'};movements.push(m);record(w,'independence-movement',[n.id,t.id],law,{movementId:m.id},index)}
   continue
  }
  if(m.formedYear>=w.year)continue
  const id=uid('independent-state',t.id,w.year),governmentId=uid('independent-government',t.id,w.year)
  const law=evaluateIndependenceEstablishment({parentStateId:n.id,candidateStateId:id,movementId:m.id,supportAssessmentRef:m.id,viabilityAssessmentRef:t.id,decisionRef:uid('decision',t.id,w.year),movementExists:true,establishmentConditionsMet:grievance>.5,decisionAccepted:draw(w.seed,w.year,t.id,'independence-consent')<grievance,conditions:gate('connected-remainder',true),hazardPerYear:.08})
  if(!select(w,t.id,[law]))continue
  n.tileIds=n.tileIds.filter(id=>id!==t.id)
  w.entities.nations.push({id,foundingYear:w.year,tileIds:[t.id],governmentId,structure:'local-state',status:'active',predecessorStateId:n.id})
  w.entities.governments.push({id:governmentId,stateId:id,formedYear:w.year,regime:'unspecified',status:'active'})
  t.legalOwnerId=id;t.effectiveControllerId=id;m.status='established';m.successorId=id
  index.nations.set(id,w.entities.nations.at(-1))
  record(w,'state-separated',[n.id,id,t.id],law,{movementId:m.id},index)
 }
 reconcilePrototypeRegions(w)
 updatePrototypeOccupationAdministration(w)
}

