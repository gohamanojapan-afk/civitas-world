import {watershedStockAfter,mineralReserveAfter} from '../engine/src/models/sm16.mjs'
import {logisticGrowthAfter} from '../engine/src/models/sm01.mjs'
import {sm16ParameterValues} from '../engine/src/models/sm16-parameters.mjs'
import {count,finite,nonnegative} from '../engine/src/models/numeric.mjs'
// SM16 §§11,14,19–20. Historical state only; no modern reserves or
// discharge imported. Water volumes and forest biomass in consistent units.
// Resource metadata is scoped and opt-in; reserve quantities are ledger-owned.
function index(rows,name){if(!Array.isArray(rows))throw new RangeError(name);const m=new Map();for(const r of rows){if(typeof r.id!=='string'||!r.id||m.has(r.id))throw new RangeError('duplicate/invalid '+name);m.set(r.id,r)}return m}
function keys(r,allowed){if(Object.keys(r).some(k=>!allowed.includes(k)))throw new RangeError('unexpected resource request field')}
export function validateAnnualResources(world,ledger){
 if(world.waterBasins!==undefined){const basins=index(world.waterBasins,'basins');for(const b of basins.values()){nonnegative(b.stock,'water stock');if(b.nextDown!==null&&(!basins.has(b.nextDown)||b.nextDown===b.id))throw new RangeError('invalid basin outlet')}const done=new Set();for(const id of basins.keys()){const active=new Set();let k=id;while(k!==null&&!done.has(k)){if(active.has(k))throw new RangeError('basin cycle');active.add(k);k=basins.get(k).nextDown}for(const x of active)done.add(x)}}
 for(const t of world.tiles)if(t.environment?.forest!==undefined){const {biomass,capacity,area}=t.environment.forest;nonnegative(biomass,'biomass');nonnegative(capacity,'capacity');nonnegative(area,'forest area');if(capacity===0||biomass>capacity||!Number.isFinite(t.areaKm2)||area>t.areaKm2||area===0&&biomass>0)throw new RangeError('forest bounds')}
 const tileIds=new Set(world.tiles.map(t=>t.id))
 if(world.mineralDeposits!==undefined)for(const d of index(world.mineralDeposits,'deposits').values()){if(!ledger.reserves.has(d.id))throw new RangeError('unknown reserve');count(d.known,'known');if(d.known>ledger.reserves.get(d.id))throw new RangeError('known exceeds actual');if(!tileIds.has(d.tileId))throw new RangeError('unknown deposit tile')}
}
export function annualResourceProposal(world,ledger,requests={}){
 if(!requests||typeof requests!=='object'||Array.isArray(requests))throw new RangeError('invalid resources request')
 keys(requests,['water','forests','minerals'])
 validateAnnualResources(world,ledger)
 const {water=[],forests=[],minerals=[]}=requests
 const waterRows=index(water,'water requests'),forestRows=index(forests,'forest requests'),mineralRows=index(minerals,'mineral requests')
 const updates={water:[],forests:[],minerals:[]},operations=[]
 if(waterRows.size){
  const basins=index(world.waterBasins,'basins'),incoming=new Map()
  if(basins.size!==waterRows.size||[...waterRows.keys()].some(id=>!basins.has(id)))throw new RangeError('all connected basin stocks required')
  for(const [id,r] of waterRows){keys(r,['id','precipitation','evaporation','consumption','outflow']);const out=nonnegative(r.outflow,'outflow');const next=basins.get(id).nextDown;if(next!==null)incoming.set(next,finite((incoming.get(next)??0)+out,'inflow'))}
  for(const [id,r] of waterRows){const b=basins.get(id);updates.water.push({id,stock:watershedStockAfter(b.stock,{precipitation:r.precipitation,evaporation:r.evaporation,consumption:r.consumption,outflow:r.outflow,inflow:incoming.get(id)??0})})}
 }
 const tiles=new Map(world.tiles.map(t=>[t.id,t]))
 for(const [id,r] of forestRows){
  keys(r,['id','harvest','damage','planting','overrides','inventoryId'])
  const f=tiles.get(id)?.environment?.forest;if(!f)throw new RangeError('missing historical forest')
  const grown=logisticGrowthAfter(f.biomass,sm16ParameterValues(r.overrides??{}).forestRegeneration,f.capacity,1)
  // Annual split: natural growth, then realized removals, then planting.
  // Reject rather than silently discard biomass exceeding carrying capacity.
  const removed=finite(nonnegative(r.harvest,'harvest')+nonnegative(r.damage,'damage'),'removal')
  const next=finite(grown-removed+nonnegative(r.planting,'planting'),'biomass')
  if(removed>grown||next>f.capacity||f.area===0&&next>0)throw new RangeError('forest stock bounds')
  if(r.inventoryId!==undefined){const harvest=count(r.harvest,'timber harvest');if(r.inventoryId!=='wood:'+id||!ledger.industrialInventory?.has(r.inventoryId))throw new RangeError('matching timber inventory required');if(harvest)operations.push({kind:'industrialStockFlow',source:r.inventoryId,produced:harvest,consumed:0,discarded:0})}
  updates.forests.push({id,biomass:next})
 }
 const deposits=index(world.mineralDeposits??[],'deposits')
 for(const [id,r] of mineralRows){
  keys(r,['id','discovered','extracted','inventoryId'])
  const d=deposits.get(id);if(!d)throw new RangeError('unknown deposit')
  const extracted=count(r.extracted,'extracted'),discovered=count(r.discovered,'discovered')
  const next=mineralReserveAfter(ledger.reserves.get(id),d.known,discovered,extracted)
  if(extracted>0&&(!ledger.industrialInventory?.has(r.inventoryId)||typeof r.inventoryId!=='string'))throw new RangeError('authorized matching-unit inventory required')
  operations.push({kind:'extractResource',source:id,amount:extracted})
  if(extracted>0)operations.push({kind:'industrialStockFlow',source:r.inventoryId,produced:extracted,consumed:0,discarded:0})
  updates.minerals.push({id,known:next.known})
 }
 return {updates,operations}
}
export function applyAnnualResources(world,updates){
 const basins=new Map((world.waterBasins??[]).map(x=>[x.id,x])),tiles=new Map(world.tiles.map(x=>[x.id,x])),deposits=new Map((world.mineralDeposits??[]).map(x=>[x.id,x]))
 for(const r of updates.water)basins.get(r.id).stock=r.stock
 for(const r of updates.forests)tiles.get(r.id).environment.forest.biomass=r.biomass
 for(const r of updates.minerals)deposits.get(r.id).known=r.known
}

// Explicit non-recycled farm-water allocation: allocated usable volume is
// charged once against the basin's integrated net consumption. Other demand
// may use the residual. Historical basin membership is caller initialized.
export function annualFarmWaterAllocations(world,water,allocations=[]){
 const a=index(allocations,'farm water allocations'),basins=index(water??[],'water requests'),tiles=new Map(world.tiles.map(t=>[t.id,t])),used=new Map(),result=new Map()
 for(const [id,r] of a){
  keys(r,['id','basinId','volume'])
  if(!tiles.has(id)||tiles.get(id).waterBasinId!==r.basinId||!basins.has(r.basinId))throw new RangeError('historical basin allocation required')
  const volume=nonnegative(r.volume,'farm water volume'),sum=finite((used.get(r.basinId)??0)+volume,'allocated volume')
  if(sum>nonnegative(basins.get(r.basinId).consumption,'net consumption'))throw new RangeError('farm water overallocated')
  used.set(r.basinId,sum);result.set(id,volume)
 }
 return result
}
