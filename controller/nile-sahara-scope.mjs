// NS002: derive the historical 197 local tiles and a minimal connecting
// land corridor from the permanent mesh; no synthetic shortcut edges.
import {selectGenesisTiles} from './prototype-genesis.mjs'
import {initializeScenarioState} from './prototype-core.mjs'
const sorted=xs=>[...xs].sort()
const roots=['region:873','region:3086']
function graph(geo){
 const {earth,runtime}=geo,by=new Map(earth.tiles.map(t=>[t.id,t])),eligible=new Map()
 const valid=id=>{
  if(!by.has(id))return false
  if(!eligible.has(id)){const q=runtime.tile(id);eligible.set(id,q.surfaceFractions?.landFraction>.5&&Number.isFinite(q.climate?.annualTemperatureC)&&Number.isFinite(q.climate?.annualPrecipitationMm))}
  return eligible.get(id)
 }
 const neighbors=id=>sorted(by.get(id).neighbors.filter(n=>by.get(n)?.neighbors.includes(id)&&valid(n)))
 return {by,valid,neighbors}
}
function connectedGroups(ids,neighbors){
 const remaining=new Set(ids),groups=[]
 for(const id of sorted(ids)){
  if(!remaining.delete(id))continue
  const group=[id]
  for(let i=0;i<group.length;i++)for(const next of neighbors(group[i]))if(remaining.delete(next))group.push(next)
  groups.push(sorted(group))
 }
 return groups
}
// Multi-source breadth-first search minimizes added tiles, with stable ID
// tie-breaks. A geometric path is not evidence of usable roads or commerce.
export function shortestConnectingPath(from,to,neighbors){
 const queue=sorted(from),parent=new Map(queue.map(id=>[id,null])),ends=new Set(to)
 for(let i=0;i<queue.length;i++){
  const id=queue[i]
  if(ends.has(id)){const path=[];for(let p=id;p!==null;p=parent.get(p))path.push(p);return path.reverse()}
  for(const n of sorted(neighbors(id)))if(!parent.has(n)){parent.set(n,id);queue.push(n)}
 }
 return null
}
export function deriveNileSaharaScope(geo){
 const {earth}=geo,{by,valid,neighbors}=graph(geo),regionByTile=new Map(earth.regions.flatMap(r=>r.tileIds.map(id=>[id,r.id])))
 const near=new Set(earth.regions.filter(r=>roots.includes(r.id)).flatMap(r=>r.tileIds.filter(valid)))
 let front=sorted(near)
 for(let i=0;i<3;i++){const next=[];for(const id of front)for(const n of neighbors(id))if(!near.has(n)){near.add(n);next.push(n)}front=next}
 const referenceRegions=sorted(new Set([...near].map(id=>regionByTile.get(id))))
 const core=sorted(earth.regions.filter(r=>referenceRegions.includes(r.id)).flatMap(r=>r.tileIds.filter(valid)))
 const components=connectedGroups(core,neighbors)
 const nile=components.find(c=>c.some(id=>regionByTile.get(id)===roots[0])),sahara=components.find(c=>c.some(id=>regionByTile.get(id)===roots[1]))
 if(components.length!==2||!nile||!sahara||nile===sahara)throw Error('historical Nile/Sahara partition changed')
 const path=shortestConnectingPath(nile,sahara,neighbors)
 if(!path)throw Error('no eligible land path')
 const coreSet=new Set(core),corridor=path.filter(id=>!coreSet.has(id)),connected=sorted([...core,...corridor])
 const oldGenesis=selectGenesisTiles(geo,{seed:42,fertility:.5}).origins
 if(oldGenesis.some(id=>coreSet.has(id)))throw Error('historical external genesis scope changed')
 const locate=id=>{const t=by.get(id);return {id,latitude:t.lat,longitude:t.lon,referenceRegionId:regionByTile.get(id)}}
 return {schema:'civitas-nile-sahara-scope-v1',earthSource:earth.source,selection:{roots,reciprocalNeighborSteps:3,landFractionThresholdExclusive:.5,completeReferenceRegions:true,referenceRegions},historical:{tileIds:sorted([...core,...oldGenesis]),localTileIds:core,externalGenesis:oldGenesis.map(locate)},localComponents:{nile,sahara},corridor:{path:path.map(locate),addedTileIds:corridor,shortestAdditionalTileCount:corridor.length},connectedCandidate:{tileIds:connected,componentCount:connectedGroups(connected,neighbors).length},assumptions:'Geometric eligibility only; no evidence of viable roads, historical water, mines or settlements. Modern reference data are provisional.'}
}

// NS002 revision: use the geographic envelope, not one hand-picked route.
// Monotone-chain hull of lon/lat tile centers. These axes are an explicit
// small-region selection convention rather than a geodesic boundary.
const cross=(a,b,c)=>(b.lon-a.lon)*(c.lat-a.lat)-(b.lat-a.lat)*(c.lon-a.lon)
export function tileCenterHull(points){
 const p=[...points].sort((a,b)=>a.lon-b.lon||a.lat-b.lat||a.id.localeCompare(b.id))
 if(p.length<3)throw Error('at least three centers required')
 const half=xs=>{const h=[];for(const x of xs){while(h.length>=2&&cross(h.at(-2),h.at(-1),x)<=0)h.pop();h.push(x)}return h}
 const lower=half(p),upper=half([...p].reverse()),hull=[...lower.slice(0,-1),...upper.slice(0,-1)]
 if(hull.length<3)throw Error('degenerate center hull')
 return hull
}
export function pointInsideCenterHull(point,hull){
 // Distance from each CCW supporting line, in coordinate degrees (inclusive).
 return hull.every((a,i)=>{const b=hull[(i+1)%hull.length];return cross(a,b,point)>=-1e-9*Math.hypot(b.lon-a.lon,b.lat-a.lat)})
}
export function deriveNileSaharaAreaScope(geo){
 const previous=deriveNileSaharaScope(geo),{by,valid,neighbors}=graph(geo)
 const core=previous.historical.localTileIds,original=new Set(core)
 const hull=tileCenterHull(core.map(id=>by.get(id)))
 const ids=sorted(geo.earth.tiles.filter(t=>pointInsideCenterHull(t,hull)&&valid(t.id)).map(t=>t.id))
 const selected=new Set(ids),added=ids.filter(id=>!original.has(id))
 if(core.some(id=>!selected.has(id))||previous.corridor.addedTileIds.some(id=>!selected.has(id)))throw Error('area scope lost prior local cells')
 const componentCount=connectedGroups(ids,neighbors).length
 if(componentCount!==1)throw Error('area scope is not continuous')
 return {...previous,schema:'civitas-nile-sahara-scope-v2',areaCandidate:{method:'inclusive convex hull of the 197 local tile centers in longitude/latitude degrees, land fraction > 0.5 and finite climate',hull:hull.map(t=>({id:t.id,longitude:t.lon,latitude:t.lat})),tileIds:ids,addedTileIds:added,componentCount,referenceRegions:sorted(new Set(ids.map(id=>by.get(id).regionId)))},assumptions:previous.assumptions+' Area selection does not designate any corridor as a privileged transport route.'}
}

// Explicit choice required: the historical experiment cannot be silently
// loaded as a geographically local game. This projection leaves the original
// geography untouched. Only static reference lookups for in-scope tiles are
// used by the annual controller; no external economy or rainfall catchment.
export function projectNileSaharaGeography(geo,scope,variant){
 if(!['civitas-nile-sahara-scope-v1','civitas-nile-sahara-scope-v2'].includes(scope.schema)||scope.earthSource!==geo.earth.source)throw Error('scope reference mismatch')
 const ids=variant==='area-457'&&scope.schema==='civitas-nile-sahara-scope-v2'?scope.areaCandidate.tileIds:variant==='connected-216'?scope.connectedCandidate.tileIds:variant==='local-197'?scope.historical.localTileIds:null
 if(!ids)throw Error('explicit local scope variant required')
 const allowed=new Set(ids)
 if(allowed.size!==ids.length||ids.length!==({'area-457':457,'connected-216':216,'local-197':197}[variant]))throw Error('invalid scope size')
 const {by,valid,neighbors}=graph(geo)
 if(ids.some(id=>!valid(id)))throw Error('unknown or ineligible scope tile')
 if(connectedGroups(ids,neighbors).length!==(variant==='local-197'?2:1))throw Error('scope connectivity mismatch')
 const tiles=ids.map(id=>({...by.get(id),neighbors:neighbors(id).filter(n=>allowed.has(n))}))
 const regions=geo.earth.regions.map(r=>({id:r.id,tileIds:r.tileIds.filter(id=>allowed.has(id))})).filter(r=>r.tileIds.length)
 if(new Set(regions.flatMap(r=>r.tileIds)).size!==ids.length)throw Error('scope region coverage')
 const inside=id=>{if(!allowed.has(id))throw RangeError('outside Nile–Sahara scope')}
 return {earth:{source:geo.earth.source+(variant==='area-457'?':nile-sahara-v2:':':nile-sahara-v1:')+variant,tiles,regions},runtime:{...geo.runtime,tile:id=>{inside(id);return geo.runtime.tile(id)}},adapter:{...geo.adapter,agriculturalInput:(id,...args)=>{inside(id);return geo.adapter.agriculturalInput(id,...args)}}}
}

// The chosen release configuration is versioned data, not hidden defaults.
// Returning geography alongside state lets callers use the same clipped
// reference when planning future years or restoring checkpoints.
export function initializeNileSaharaRelease(geo,scope,release){
 const expected=release.schema==='civitas-nile-sahara-release-v2'&&release.variant==='area-457'&&scope.schema==='civitas-nile-sahara-scope-v2'?457:release.schema==='civitas-nile-sahara-release-v1'&&release.variant==='connected-216'?216:0
 if(!expected||release.boundary?.economy!=='closed'||release.settings?.activeTiles!==expected||release.settings.globalSpread!==false||release.settings.geographicEconomy!==false||release.settings.allHabitable===true||release.settings.initialPopulation!==release.initialPopulation?.perTile||release.initialPopulation.total!==expected*release.settings.initialPopulation||release.settings.initialOre!==0||release.settings.annualExtraction!==0)throw Error('invalid release configuration')
 const geography=projectNileSaharaGeography(geo,scope,release.variant)
 const state=initializeScenarioState(geography,release.settings)
 const ids=new Set(geography.earth.tiles.map(t=>t.id))
 if(state.world.tiles.length!==expected||state.world.tiles.some(t=>!ids.has(t.id))||new Set(state.world.tiles.map(t=>t.id)).size!==expected)throw Error('release initialization differs from scope')
 return {geography,state}
}
