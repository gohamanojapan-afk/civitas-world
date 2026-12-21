// Integrated 239: matched, buyer-funded corridor orders. The traded food
// physically traverses each reciprocal edge; the intermediary has no
// unsecured credit or speculative stock. SM04 landed margin, SM05 shared
// handling and SM16 funded infrastructure recovery. Provisional settings.
import {count,fraction,nonnegative} from '../engine/src/models/numeric.mjs'
import {commerceDistanceKm} from './prototype-food-commerce.mjs'
import {localCaravanPaths} from './prototype-local-commerce.mjs'
export const roadFundId=id=>'transport-investment:'+id
export function terrainDifficulty(precipitationMm,reliefM){
 const dry=Number.isFinite(precipitationMm)?Math.max(0,1-precipitationMm/250):0
 const relief=Number.isFinite(reliefM)?Math.min(2,Math.max(0,reliefM)/1000):0
 return 1+dry+relief
}
export function corridorFreightQuotes(path,by,quotes,settings,distanceScale){
 if(path.length<3||new Set(path).size!==path.length)throw RangeError('corridor path')
 const out=[]
 for(let i=1;i<path.length-1;i++){
  const prev=by.get(path[i-1]),tile=by.get(path[i]),next=by.get(path[i+1])
  // Each edge's distance charge is allocated once: boundary edges entirely
  // to their adjacent intermediate, interior edges half to each intermediate.
  const km=commerceDistanceKm(prev,tile)*(i===1?1:.5)+commerceDistanceKm(tile,next)*(i===path.length-2?1:.5)
  const legs=(i===1?1:.5)+(i===path.length-2?1:.5)
  const difficulty=tile.corridorTerrainDifficulty??1,condition=tile.infrastructureCondition??.5
  nonnegative(difficulty,'terrain difficulty');fraction(condition,'road condition')
  const rate=nonnegative(settings.freightRate,'freight rate')*(legs+km/distanceScale)*quotes.get(tile.id).foodQuote*difficulty/(.5+condition)
  out.push({tileId:tile.id,quote:nonnegative(rate,'corridor freight quote'),difficulty})
 }
 return out
}
// Minimum source and freight claims, all integer physical goods. Buyer pays
// no more than local nutritional reference bid nor available opening goods.
// Excess trade spread is shared by the cooperating local intermediaries.
export function corridorSettlement({surplus,demand,capacity,availableGoods,baseLot,sourcePrice,buyerPrice,freight}){
 for(const [x,k] of [[surplus,'surplus'],[demand,'demand'],[capacity,'capacity'],[availableGoods,'goods'],[baseLot,'base lot']])count(x,k)
 if(!baseLot||!freight.length||!(sourcePrice>0)||!(buyerPrice>0)||!Number.isFinite(sourcePrice+buyerPrice))throw RangeError('corridor price inputs')
 const freightRate=freight.reduce((n,f)=>n+nonnegative(f.quote,'freight'),0),landed=sourcePrice+freightRate
 if(buyerPrice<=landed||availableGoods<1+freight.length)return null
 const max=Math.min(surplus,demand,capacity);if(!max)return null
 const cost=q=>{const sourceGoods=Math.max(1,Math.ceil(q*sourcePrice/baseLot)),fees=freight.map(f=>Math.max(1,Math.ceil(q*f.quote/baseLot)));return {sourceGoods,fees,total:sourceGoods+fees.reduce((n,v)=>n+v,0)}}
 // Find largest affordable physical volume; avoid a loop per kcal.
 let lo=0,hi=max
 while(lo<hi){const mid=lo+Math.ceil((hi-lo)/2);if(cost(mid).total<=availableGoods)lo=mid;else hi=mid-1}
 if(!lo)return null
 const {sourceGoods,fees,total}=cost(lo),paid=Math.min(availableGoods,Math.floor(lo*buyerPrice/baseLot))
 if(paid<total)return null
 const margin=paid-total,n=fees.length
 return {food:lo,goods:sourceGoods,buyerGoods:paid,receipts:freight.map((f,i)=>({tileId:f.tileId,freightGoods:fees[i],marginGoods:Math.floor(margin/n)+(i<margin%n?1:0),freightQuote:f.quote,difficulty:f.difficulty}))}
}
// Bounded recipient-rooted price discovery. Only eligible links, one
// sovereign context, one simple shortest path per origin/context, no
// speculative long-distance routing. Sort by surplus bid minus delivered ask.
export function corridorCandidates({world,by,links,quotes,settings,remainingCapacity,hasSupply,hasDemand,goodsAvailable,distanceScale,stats={},offerPrices}){
 // Restrict the expensive bounded path search to buyers reachable from
 // currently sellable origin stock. A forecast alone never becomes stock.
 const near=new Map(),queue=[]
 for(const t of world.tiles)if(hasSupply(t)>0){near.set(t.id,0);queue.push(t.id)}
 for(let i=0;i<queue.length;i++){const id=queue[i],d=near.get(id);if(d>=settings.maxHops)continue
  for(const next of links.get(id)??[])if(!near.has(next)&&remainingCapacity(by.get(id),by.get(next))>0){near.set(next,d+1);queue.push(next)}
 }
 Object.assign(stats,{sellableTiles:queue.filter(id=>near.get(id)===0).length,needyTiles:0,fundedNeedyTiles:0,nearFundedNeedyTiles:0,eligiblePaths:0,priceRejectedPaths:0})
 for(const t of world.tiles)if(hasDemand(t)>0){stats.needyTiles++;if(goodsAvailable(t)>=2){stats.fundedNeedyTiles++;if(near.has(t.id))stats.nearFundedNeedyTiles++}}
 const candidates=[],seen=new Set()
 const consider=path=>{
  const key=JSON.stringify(path);if(seen.has(key))return;seen.add(key)
  const donor=by.get(path[0]),buyer=by.get(path.at(-1));if(!hasSupply(donor)||!hasDemand(buyer)||goodsAvailable(buyer)<2)return
  const freight=corridorFreightQuotes(path,by,quotes,settings,distanceScale),offers=offerPrices?offerPrices(donor,buyer):[{sourcePrice:quotes.get(donor.id).foodQuote,buyerPrice:quotes.get(buyer.id).foodQuote}]
  let accepted=false
  for(const o of offers){
   const sourcePrice=o.sourcePrice,bid=o.buyerPrice,acquisition=sourcePrice+freight.reduce((n,f)=>n+f.quote,0),margin=bid-acquisition
   if(margin>0){accepted=true;candidates.push({path,freight,sourcePrice,buyerPrice:bid,acquisition,margin,...(offerPrices?{foodClass:o.index}:{})})}
  }
  stats.eligiblePaths++;if(!accepted)stats.priceRejectedPaths++
 }
 // Enumerate every two-edge local match, including alternate middle
 // communities. A local broker can choose cheapest acquisition / best net bid.
 for(const mid of world.tiles){
  if(!near.has(mid.id)||near.get(mid.id)>1)continue
  const adjacent=[...(links.get(mid.id)??[])].filter(id=>remainingCapacity(mid,by.get(id))>0)
  const sellers=adjacent.filter(id=>hasSupply(by.get(id))>0),buyers=adjacent.filter(id=>hasDemand(by.get(id))>0&&goodsAvailable(by.get(id))>=2)
  for(const a of sellers)for(const b of buyers){
   if(a===b||new Set([by.get(a).legalOwnerId,mid.legalOwnerId,by.get(b).legalOwnerId].filter(x=>x!==null)).size>1)continue
   consider([a,mid.id,b])
  }
 }
 for(const buyer of world.tiles){if(!near.has(buyer.id)||!hasDemand(buyer)||goodsAvailable(buyer)<2)continue
  if(settings.maxHops>2)for(const path of localCaravanPaths(buyer,links,by,settings.maxHops,remainingCapacity))if(path.length>3)consider(path)
 }
 // Prefer larger actual unit spread; ties favor cheapest delivered source,
 // then higher destination bid, then deterministic route identity.
 return candidates.sort((a,b)=>b.margin-a.margin||a.acquisition-b.acquisition||b.buyerPrice-a.buyerPrice||JSON.stringify(a.path).localeCompare(JSON.stringify(b.path)))
}
export function freightFundAllocation(previousLifetime,freightGoods,share){
 count(previousLifetime,'prior freight lifetime');count(freightGoods,'received freight');fraction(share,'road share')
 const lifetime=count(previousLifetime+freightGoods,'lifetime freight')
 return {lifetime,roadGoods:Math.floor(lifetime*share)-Math.floor(previousLifetime*share)}
}

// Integrated 240: use annual actual food sufficiency, then reserve the
// estimated cost of the next annual food shortfall. No fixed revenue share.
// Road funds cannot exceed this year's unspent freight receipts, available
// stock above the reserve, or the existing physical recovery cap.
export function foodFirstRoadAllocation({unmet,reserve,available,freight,margin,foodSpent,scale=1}){
 for(const [v,k] of [[unmet,'unmet food'],[reserve,'next food reserve'],[available,'available goods'],[freight,'freight receipts'],[margin,'trading margin'],[foodSpent,'food payments'],[scale,'goods scale']])count(v,k)
 if(!scale||unmet>0)return 0
 return Math.min(10*scale,freight,Math.max(0,freight+margin-foodSpent),Math.max(0,available-reserve))
}
