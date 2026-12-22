// Integrated 261. Transport facilities are durable, paid local loading/cargo
// capacity, not virtual shipments or additional working-age residents.
// One unit costs two goods plus one available worker-year. Ten installed
// units lose one unit/year (integer wear); coefficients are provisional.
import {count} from '../engine/src/models/numeric.mjs'
export const transportGrowthSettings=Object.freeze({goodsPerUnit:2,wearDivisor:10})
export function transportGrowthOrder({opening,unserved,perWorker,unmet,reserve,available,freight,margin,foodSpent,roads,workers,scale,policy}){
 for(const [k,n] of Object.entries({opening,unserved,perWorker,unmet,reserve,available,freight,margin,foodSpent,roads,workers,scale}))count(n,k)
 if(!perWorker||!scale||policy.goodsPerUnit!==2||policy.wearDivisor!==10)throw RangeError('transport growth policy')
 const wear=Math.floor(opening/policy.wearDivisor),unitCost=policy.goodsPerUnit*scale
 // Food, actual food payments and the existing food-first road allocation
 // come first. Neither anticipated orders nor already spent receipts fund gear.
 const disposable=unmet?0:Math.min(Math.max(0,available-reserve),Math.max(0,freight+margin-foodSpent-roads))
 const wanted=Math.ceil(unserved/perWorker),built=Math.min(wanted,workers,Math.floor(disposable/unitCost))
 return {opening,unserved,perWorker,unmet,reserve,available,freight,margin,foodSpent,roads,workers,scale,wear,wanted,disposable,built,spent:built*unitCost,closing:count(opening-wear+built,'transport facilities')}
}
export function transportEquipmentBonus(a,b,perWorker){
 // Loading/staging facilities at either endpoint help this edge. The real
 // shared handling budget and hard physical link cap still apply.
 if(!perWorker)return 0
 return count((count(a.transportEquipmentUnits??0,'transport facilities')+count(b.transportEquipmentUnits??0,'transport facilities'))*perWorker,'equipment capacity')
}
export function validateTransportGrowth(world,expected=undefined){
 const p=world.prototypeTransportGrowth
 if(expected!==undefined&&((expected==='endogenous')!==!!p||!['legacy','endogenous'].includes(expected)))throw RangeError('transport growth setting mismatch')
 if(!p){if(world.tiles.some(t=>Object.hasOwn(t,'transportEquipmentUnits')||Object.hasOwn(t,'transportGrowthEvidence')))throw RangeError('transport growth metadata without policy');return}
 if(p.goodsPerUnit!==2||p.wearDivisor!==10||!world.prototypeCorridorTrade||!world.prototypeHouseholdEconomy||!world.prototypeInvestment)throw RangeError('transport growth dependencies')
 for(const t of world.tiles){
  const n=count(t.transportEquipmentUnits,'transport facilities')
  if(!world.year){if(n!==0||t.transportGrowthEvidence!==undefined)throw RangeError('transport growth initial state');continue}
  const e=t.transportGrowthEvidence
  if(!e||e.year!==world.year||e.closing!==n||e.perWorker!==world.prototypeFoodCommerce.perWorkingAgeKcal||e.scale!==(world.prototypeGoodsScale??1)||e.unmet!==t.annualFoodEvidence?.unmet||e.built!==t.localEconomyEvidence?.transportConstruction||e.workers!==e.built+t.localEconomyEvidence?.remaining+(t.localEconomyEvidence?.merchantConstruction??0)+(t.localEconomyEvidence?.merchantProcurement??0))throw RangeError('transport growth evidence')
  const recomputed=transportGrowthOrder({...e,policy:p})
  for(const [k,value] of Object.entries(recomputed))if(e[k]!==value)throw RangeError('transport growth accounting')
  const r=t.regionalPriceEvidence
  const a=r?.corridorFoodPriority
  if(!a||e.available!==a.available-a.roadGoods||e.reserve!==(a.unmet?e.available:Math.max(e.scale,a.reserve))||e.freight!==r.corridorFreightGoods||e.margin!==r.corridorMarginGoods||e.roads!==r.corridorRoadFundsAdded||e.foodSpent!==r.goodsSpentOnFood||e.foodSpent!==a.foodSpent)throw RangeError('transport growth revenue evidence')
 }
}
