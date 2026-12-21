// Optional caller-owned geographic reference bundle. Modern occurrences
// constrain demonstration mine location only, not historical reserves.
// Modern topology is adopted explicitly as a provisional scenario assumption.
const pair=(a,b)=>JSON.stringify([a,b].sort())
export function initializeGeographicEconomy(world,geography,settings){
 const {runtime,adapter}=geography
 const mode={basins:runtime.reference.basinOrder()!==null,resources:world.tiles.some(t=>runtime.reference.resourceEvidence(t.id)!==null),transport:runtime.transport!==null}
 if(mode.basins){
  const {waterBasins,memberships}=adapter.basinScenarioState(()=>0,(_id,link)=>link?.status==='matched'?link.basinIds[0]:null)
  world.waterBasins=waterBasins
  for(const t of world.tiles)if(memberships.has(t.id))t.waterBasinId=memberships.get(t.id)
 }
 if(mode.resources){
  // One provisional mine per evidence-bearing tile. Each feedstock has a
  // separate inventory; evidence counts do not determine reserve volumes.
  const deposits=[]
  for(const tile of world.tiles){const evidence=runtime.reference.resourceEvidence(tile.id)?.mineralOccurrenceIds[0];if(!evidence)continue
   const first=deposits.length===0,id=first?'ore':'ore:'+tile.id,inventoryId=first?'ore-stock':'ore-stock:'+tile.id
   deposits.push({id,tileId:tile.id,known:settings.initialOre,evidenceId:evidence,inventoryId,quantityBasis:'provisional-scenario'})
  }
  world.mineralDeposits=deposits
 }
 if(mode.transport){
  const ids=new Set(world.tiles.map(t=>t.id)),byTile=new Map(world.tiles.map(t=>[t.id,t])),links=[]
  for(const t of world.tiles)for(const id of t.neighbors)if(t.id<id&&ids.has(id)){
   const edge=runtime.transport.edge(t.id,id)
   if(edge?.mode!=='land')continue
   // Explicit primitive land transport policy; no modern road network assumed.
   const capacity=Math.floor((world.prototypePublicFinance?(t.transportRiverIds?.some(r=>byTile.get(id)?.transportRiverIds?.includes(r))?1000000000:100000000):1000000)/(1+edge.distanceKm/100))
   links.push({id:pair(t.id,id),a:t.id,b:id,distanceKm:edge.distanceKm,capacity})
  }
  world.prototypeTransportLinks=links
 }
 world.geographicEconomy=mode
}
export function planGeographicWater(world,geography,settings,farmAreas){
 if(!world.geographicEconomy?.basins)return {water:[],farmWater:[],volumes:new Map()}
 const {adapter,runtime}=geography
 if(runtime.reference.basinOrder()===null)throw Error('same local basin reference required to resume')
 const demands=new Map(),precip=new Map(),byBasin=new Map()
 for(const t of world.tiles){
  if(!t.waterBasinId)continue
  const q=runtime.tile(t.id)
  if(q.basin?.status!=='matched'||'hybas:'+q.basin.basinIds[0]!==t.waterBasinId)throw Error('basin membership changed')
  const area=farmAreas?.get(t.id)??t.historicalLandKm2*settings.cultivatedFraction
  // New water policy uses the same mm·km² unit for precipitation and farm demand.
  // Older saved scenarios retain their previous numerical interpretation.
  const demand=Math.ceil(Math.max(1,area*1000)),rain=Math.floor(Math.max(0,q.climate.annualPrecipitationMm*t.historicalLandKm2*(settings.waterSupplyPolicy==='river-proxy'?1:1000)*.1))
  demands.set(t.waterBasinId,(demands.get(t.waterBasinId)??0)+demand)
  precip.set(t.waterBasinId,(precip.get(t.waterBasinId)??0)+rain)
  if(!byBasin.has(t.waterBasinId))byBasin.set(t.waterBasinId,[])
  byBasin.get(t.waterBasinId).push({id:t.id,demand})
 }
 const result=adapter.annualBasinRequests(world,b=>({precipitation:precip.get(b.id)??0,evaporation:0,demand:demands.get(b.id)??0,retentionTarget:0}))
 const farmWater=[],volumes=new Map()
 for(const r of result.water){
  let available=r.consumption
  for(const t of byBasin.get(r.id)??[]){
   const volume=Math.min(t.demand,available);available-=volume
   volumes.set(t.id,volume);farmWater.push({id:t.id,basinId:r.id,volume})
  }
 }
 return {water:result.water,farmWater,volumes,totals:result.totals}
}
export function validateGeographicEconomy(world,geography){
 const mode=world.geographicEconomy
 if(!mode)return
 const {runtime}=geography
 if(mode.basins&&runtime.reference.basinOrder()===null||mode.transport&&!runtime.transport)throw Error('same local geography bundle required to resume')
 if(mode.resources){if(!world.tiles.some(t=>runtime.reference.resourceEvidence(t.id)!==null))throw Error('same local resource reference required to resume')
 for(const d of world.mineralDeposits??[])if(!runtime.reference.resourceEvidence(d.tileId)?.mineralOccurrenceIds.includes(d.evidenceId))throw Error('mineral evidence changed')}
 if(mode.transport)for(const link of world.prototypeTransportLinks??[]){const e=runtime.transport.edge(link.a,link.b);if(e?.mode!=='land'||e.distanceKm!==link.distanceKm)throw Error('transport reference changed')}
}
