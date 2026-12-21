// Integrated 230: observe the actual barter routes and stock snapshots.
// Counts describe attempts at each stage and are not globally unique pairs.
const counter=()=>({evaluated:0,outcomes:{}})
function record(c,reason){c.evaluated++;c.outcomes[reason]=(c.outcomes[reason]??0)+1}
const byMode=()=>({international:counter(),domestic:counter(),community:counter()})
export function createBarterAudit(){
 const routes=byMode(),direct=byMode(),excludedViable=byMode(),transit=counter(),transitDonors=counter(),communityTiles=counter()
 return {status:'not-called',routes,direct,excludedViable,transit,transitDonors,communityTiles,
  route:(mode,reason)=>record(routes[mode],reason),
  attempt:(mode,reason)=>record(mode==='transit'?transit:direct[mode],reason),
  excluded:(mode,reason)=>record(excludedViable[mode],reason),
  transitDonor:reason=>record(transitDonors,reason),communityTile:reason=>record(communityTiles,reason)}
}
const toDecimal=n=>n.toString()
export function observeBarterOpening(world,ledger,dailyEnergy){
 let surplus=0,deficit=0,balanced=0,unclassified=0,deficitWithGoods=0,deficitWithoutGoods=0
 let surplusFood=0n,deficitFood=0n
 for(const t of world.tiles){
  const food=ledger.food.get(t.id),reserve=Math.ceil(ledger.population.get(t.id)*dailyEnergy*360)
  if(!Number.isSafeInteger(food)||!Number.isSafeInteger(reserve)){unclassified++;continue}
  if(food>reserve){surplus++;surplusFood+=BigInt(food-reserve)}
  else if(food<reserve){deficit++;deficitFood+=BigInt(reserve-food);if(ledger.industrialInventory.get('goods:'+t.id)>0)deficitWithGoods++;else deficitWithoutGoods++}
  else balanced++
 }
 return {surplus,deficit,balanced,unclassified,deficitWithGoods,deficitWithoutGoods,surplusFood:toDecimal(surplusFood),deficitFood:toDecimal(deficitFood)}
}
import {goodsScale,goodsCurrencyUnit} from './prototype-goods-units.mjs'
export function observeFinishedGoods(world,snapshot){
 const scale=goodsScale(world)
 const inv=snapshot.industrialInventory,distribution={zero:0,one:0,twoOrMore:0,missing:0}
 let total=0n
 for(const t of world.tiles){
  const n=inv.get('goods:'+t.id)
  if(!Number.isSafeInteger(n)||n<0){distribution.missing++;continue}
  total+=BigInt(n);if(n===0)distribution.zero++;else if(n<=scale)distribution.one++;else distribution.twoOrMore++
 }
 const origins=new Set((world.entities?.currencies??[]).filter(c=>c.kind==='commodity-goods'&&c.unit===goodsCurrencyUnit(world)&&c.status==='active'&&c.formedYear<=world.year).map(c=>c.originTileId))
 const currencyOrigins={zero:0,one:0,twoOrMore:0,missing:0}
 for(const id of origins){const n=inv.get('goods:'+id);if(!Number.isSafeInteger(n)||n<0)currencyOrigins.missing++;else if(n===0)currencyOrigins.zero++;else if(n<=scale)currencyOrigins.one++;else currencyOrigins.twoOrMore++}
 return {distribution,total:toDecimal(total),currencyOrigins,...(scale!==1?{goodsScale:scale}: {})}
}
export function summarizeBarter(audit){
 const {status,routes,direct,excludedViable,transit,transitDonors,communityTiles,opening,goods,commerce,corridor,corridorTrace}=audit
 return {status,routes,direct,excludedViable,transit,transitDonors,communityTiles,...(opening?{opening}:{}),...(goods?{goods}:{}),...(commerce?{commerce}:{}),...(corridor?{corridor}:{}),...(corridorTrace?{corridorTrace}:{})}
}
