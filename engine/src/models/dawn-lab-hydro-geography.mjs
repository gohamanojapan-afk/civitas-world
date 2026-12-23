// Read-only audit of the approved scope; no invented hydrogeology.
export function auditHydroGeography(geo,scope){
 if(scope.schema!=='civitas-nile-sahara-scope-v2'||scope.earthSource!==geo.earth.source)throw Error('scope source mismatch');
 const ids=scope.areaCandidate.tileIds,allowed=new Set(ids),by=new Map(geo.earth.tiles.map(t=>[t.id,t]));
 if(ids.length!==457||allowed.size!==457)throw Error('scope size');
 const edges=[],rows=ids.map((id,i)=>{
 const t=by.get(id);if(!t||!Number.isFinite(t.areaKm2)||t.areaKm2<=0)throw Error('tile area');
 const q=geo.runtime.tile(id),f=q.surfaceFractions?.landFraction;
 if(!Number.isFinite(f)||f<=.5||f>1)throw Error('land fraction');
 const neighbors=t.neighbors.filter(n=>allowed.has(n));
 if(new Set(neighbors).size!==neighbors.length||neighbors.some(n=>n===id||!by.get(n)?.neighbors.includes(id)))throw Error('invalid adjacency');
 for(const n of neighbors)if(id<n)edges.push([id,n]);
 return {id,lat:t.lat,lon:t.lon,areaKm2:t.areaKm2,landAreaKm2:t.areaKm2*f,neighbors,boundaryNeighbors:t.neighbors.filter(n=>!allowed.has(n)),terrain:q.landTerrain,climate:q.climate,hydrography:q.hydrography,basin:q.basin};
 });
 const map=new Map(rows.map(x=>[x.id,x])),seen=new Set([ids[0]]),queue=[ids[0]];
 for(let i=0;i<queue.length;i++)for(const n of map.get(queue[i]).neighbors)if(!seen.has(n)){seen.add(n);queue.push(n);}
 if(seen.size!==457)throw Error('disconnected scope');
 const coverage=fn=>rows.filter(fn).length;
 return {source:scope.earthSource,rows,edges,summary:{tiles:rows.length,edges:edges.length,landAreaKm2:rows.reduce((s,x)=>s+x.landAreaKm2,0),boundaryTiles:coverage(x=>x.boundaryNeighbors.length>0),elevation:coverage(x=>Number.isFinite(x.terrain?.elevationM)),relief:coverage(x=>Number.isFinite(x.terrain?.reliefM)),rain:coverage(x=>Number.isFinite(x.climate?.annualPrecipitationMm)),hydrography:coverage(x=>x.hydrography!=null),basin:coverage(x=>x.basin!=null)}};
}
