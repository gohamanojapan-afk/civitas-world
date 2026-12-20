// Public Natural Earth hydro-links identify geometric river contact, not
// discharge, direction, freshwater lakes, historical access or river rights.
// Use a conservative *scenario* annual runoff budget per feature, from the
// reference land precipitation of intersecting tiles. No inferred topology.
// Split each source tile's non-farm runoff across its distinct features once.
// Units are mm * km² (one unit = 1,000 m³), as in the rain-fed farm proposal.
import {nonnegative,fraction} from '../engine/src/models/numeric.mjs'
const cache=new WeakMap()
export function riverRainReference(geography){
 if(cache.has(geography))return cache.get(geography)
 const byTile=new Map(),rainByRiver=new Map(),ref=geography.runtime.reference
 if(ref&&geography.earth.tiles.length&&ref.get(geography.earth.tiles[0].id,'hydro-links')!==null)for(const t of geography.earth.tiles){
  const ids=[...new Set(ref.get(t.id,'hydro-links')?.riverIds??[])].sort()
  if(!ids.length)continue
  if(ids.some(id=>typeof id!=='string'||!id))throw new RangeError('invalid river reference')
  byTile.set(t.id,ids)
  const land=ref.scalar(t.id,'surface-fractions','landFraction'),rain=ref.scalar(t.id,'climate','annualPrecipitationMm')
  if(!Number.isFinite(land)||land<=0||!Number.isFinite(rain)||rain<=0)continue
  const contribution=nonnegative(t.areaKm2,'tile area')*fraction(land,'land fraction')*rain/ids.length
  for(const id of ids)rainByRiver.set(id,(rainByRiver.get(id)??0)+contribution)
 }
 const result={byTile,rainByRiver};cache.set(geography,result);return result
}
// Simultaneous proportional rationing, independent of request ordering.
// Each tile requests at most its own shortage, divided across contacts.
// Each feature's allocations never exceed its single available budget.
export function allocateRiverIrrigation(requests,budgets){
 const groups=new Map(),allocated=new Map(),used=new Map()
 for(const r of requests){
  if(allocated.has(r.id))throw new RangeError('duplicate irrigation tile')
  const ids=[...new Set(r.riverIds)].sort(),demand=nonnegative(r.request,'irrigation request')
  allocated.set(r.id,0)
  if(!ids.length||!demand)continue
  for(const id of ids){if(!groups.has(id))groups.set(id,[]);groups.get(id).push({id:r.id,need:demand/ids.length})}
 }
 for(const [id,rows] of groups){
  const budget=nonnegative(budgets.get(id)??0,'river budget')
  rows.sort((a,b)=>a.id.localeCompare(b.id))
  const total=rows.reduce((s,r)=>s+r.need,0),ratio=total?Math.min(1,budget/total):0
  let sum=0
  for(const r of rows){const n=Math.min(r.need*ratio,Math.max(0,budget-sum));sum+=n;allocated.set(r.id,allocated.get(r.id)+n)}
  used.set(id,sum)
 }
 return {allocated,used}
}
export function planPublicRiverIrrigation(world,geography,p,farmAreas,basinVolumes,technologyEffect){
 const water=new Map(),contacts=new Map()
 if(p.waterSupplyPolicy!=='river-proxy')return {water,contacts,budgets:new Map(),used:new Map()}
 const {byTile,rainByRiver}=riverRainReference(geography),requests=[]
 const multiplier=(1-fraction(p.cultivatedFraction,'cultivated fraction'))*fraction(p.riverRunoffShare,'runoff')*fraction(p.riverWithdrawableShare,'withdrawable share')
 const budgets=new Map([...rainByRiver].map(([id,rain])=>[id,rain*multiplier]))
 for(const t of world.tiles){
  if(basinVolumes.has(t.id))continue // real topology is preferred, never add proxy water to a basin allocation
  const ids=byTile.get(t.id)??[];if(!ids.length)continue
  contacts.set(t.id,ids.length)
  const area=nonnegative(farmAreas.get(t.id),'cultivated area')
  if(!area)continue
  const rainfall=Math.max(0,geography.runtime.reference.scalar(t.id,'climate','annualPrecipitationMm')??0)*area
  const shortage=Math.max(0,Math.max(1,area*1000)-rainfall)
  const base=fraction(p.riverPrimitiveAccess,'primitive irrigation access'),tech=fraction(technologyEffect(t),'irrigation adoption')
  const access=base+(1-base)*tech
  requests.push({id:t.id,riverIds:ids,request:shortage*access})
 }
 const {allocated,used}=allocateRiverIrrigation(requests,budgets)
 return {water:allocated,contacts,budgets,used}
}
