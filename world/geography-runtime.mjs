// GEO-09: one explicit runtime boundary for geography, transport and regions.
// Restricted reference datasets are supplied locally by the caller. No model
// coefficients, historical initialization or automatic state mutation.
import {createGeographyLabels} from "./geography-labels.mjs";
import {createIntegratedGeographyReference} from "./integrated-geography-reference.mjs";
import {createTransportReference} from "./transport-reference.mjs";
import {createRegionPartition,applyTileOwnedPartition,reconcileRegionSovereignty,mergeCompatibleSmallRegions} from "./region-partition.mjs";

export function createGeographyRuntime(world,{datasets={},basins=null,physical=null,water=null,regionCandidate=null,infrastructure=[],modernLabels=null}={}){
 if(infrastructure.length&&physical===null)throw Error("Transport reference required for infrastructure");
 if((physical===null)!==(water===null))throw Error("Both transport datasets required");
 const infrastructureSnapshot=structuredClone(infrastructure);
 const reference=createIntegratedGeographyReference(world,datasets,basins);
 const transport=physical===null?null:createTransportReference(world,physical,water,infrastructureSnapshot);
 const labels=modernLabels===null?null:createGeographyLabels(world,modernLabels);
 const partition=createRegionPartition(world.tiles,world.regions);
 const candidate=regionCandidate===null?null:createRegionPartition(world.tiles,regionCandidate.regions);
 const areaById=new Map(world.tiles.map(t=>[t.id,t.areaKm2]));
 const adjacencyById=new Map(world.tiles.map(t=>[t.id,JSON.stringify([...t.neighbors].sort())]));
 function regionalClimate({landOnly=true}={}){
   const weight=id=>{
     const a=areaById.get(id);
     if(!Number.isFinite(a)||a<=0)throw Error("Invalid tile area");
     if(!landOnly)return a;
     const f=reference.scalar(id,"surface-fractions","landFraction");
     if(f===null)return null;
     if(!Number.isFinite(f)||f<0||f>1)throw Error("Invalid land fraction");
     return a*f;
   };
   const aggregate=field=>partition.aggregateIntensive(id=>({value:reference.scalar(id,"climate",field),weight:weight(id)}));
   const temperature=aggregate("annualTemperatureC"),precipitation=aggregate("annualPrecipitationMm");
   return temperature.map((t,i)=>({id:t.id,weightBasis:landOnly?"estimated-land-area-km2":"full-cell-area-km2",temperatureC:t,precipitationMm:precipitation[i]}));
 }
 // Aggregate parallel directed links without treating their minimum cost/time
 // as one fictitious physical connection. A fresh snapshot follows each change.
 function regionalTransport(evaluate){
   if(!transport)throw Error("Transport reference unavailable");
   if(typeof evaluate!=="function")throw Error("Explicit transport metric policy required");
   const links=new Map();
   for(const group of partition.regionEdges())for(const {a,b} of group.tileEdges){
     const edge=transport.edge(a,b);
     if(!edge)throw Error("Missing permanent transport edge");
     add(edge,a,b);add(edge,b,a);
   }
   for(const link of infrastructureSnapshot){
     if(partition.regionOf(link.a)===null||partition.regionOf(link.b)===null)continue;
     if(partition.regionOf(link.a)===partition.regionOf(link.b))continue;
     const edge=transport.infrastructure(link.id);
     add(edge,link.a,link.b);if(link.directed!==true)add(edge,link.b,link.a);
   }
   function add(edge,from,to){
     const a=partition.regionOf(from),b=partition.regionOf(to);
     const m=evaluate(edge,from,to);if(m===null)return;
     for(const k of ["capacity","cost","time"])if(!Number.isFinite(m[k])||m[k]<0)throw Error("Invalid regional transport metric "+k);
     const key=JSON.stringify([a,b]);
     if(!links.has(key))links.set(key,{from:a,to:b,parallelCapacity:0,connections:[]});
     const group=links.get(key);
     group.parallelCapacity+=m.capacity;
     if(!Number.isFinite(group.parallelCapacity))throw Error("Regional capacity overflow");
     group.connections.push({from,to,mode:edge.mode,infrastructureId:edge.mode==="infrastructure"?edge.id:null,distanceKm:edge.distanceKm,capacity:m.capacity,cost:m.cost,time:m.time});
   }
   return [...links.values()].sort((a,b)=>a.from.localeCompare(b.from)||a.to.localeCompare(b.to));
 }
 // Region references derive from current membership; permanent routes do not.
 function regionInfrastructure(routes){
   const ids=new Set(),groups=new Map(),internal=[];
   for(const route of routes){
     if(typeof route.id!=="string"||!route.id||ids.has(route.id)||!Array.isArray(route.tileIds)||route.tileIds.length<2)throw Error("Invalid infrastructure route");
     ids.add(route.id);
     for(const k of route.tileIds)if(partition.regionOf(k)===null)throw Error("Unknown infrastructure tile");
     for(let i=1;i<route.tileIds.length;i++){
       const from=route.tileIds[i-1],to=route.tileIds[i],a=partition.regionOf(from),b=partition.regionOf(to);
       if(from===to)throw Error("Degenerate infrastructure segment");
       // Explicit infrastructure may cross nonadjacent tiles (bridges, tunnels);
       // preserve that fact instead of inventing intermediate mesh edges.
       const segment={routeId:route.id,segmentIndex:i-1,from,to};
       if(a===b){internal.push({...segment,regionId:a});continue;}
       const pair=[a,b].sort(),key=JSON.stringify(pair);
       if(!groups.has(key))groups.set(key,{a:pair[0],b:pair[1],segments:[]});
       groups.get(key).segments.push(segment);
     }
   }
   return {internal,links:[...groups.values()].sort((a,b)=>a.a.localeCompare(b.a)||a.b.localeCompare(b.b))};
 }
 function tile(id){
   if(!reference.hasTile(id))throw Error("Unknown permanent tile");
   return {id,regionId:partition.regionOf(id),landTerrain:reference.landTerrain(id),basin:reference.basinTile(id),climate:reference.get(id,"climate"),soil:reference.get(id,"soil-vegetation"),hydrography:reference.get(id,"hydro-links"),landcover:reference.get(id,"landcover"),resources:reference.resourceEvidence(id),surface:transport?.node(id)?.surfaceReference??null,surfaceFractions:reference.get(id,"surface-fractions"),modernGeography:labels?.get(id)??null};
 }
 return Object.freeze({reference,transport,partition,candidate,tile,regionInfrastructure,regionalClimate,regionalTransport,
   searchModernGeography(query,limit){return labels?labels.search(query,limit):null;},
   route(start,end,access){if(!transport)throw Error("Transport reference unavailable");if(typeof access!=="function")throw Error("Explicit access policy required");return transport.route(start,end,(edge,from,to)=>access(edge,from,to,{fromSurface:transport.node(from).surfaceReference,toSurface:transport.node(to).surfaceReference,fromRegion:partition.regionOf(from),toRegion:partition.regionOf(to)}));},
   repairRegions(currentWorld,compatible){
     if(currentWorld.tiles.length!==areaById.size||new Set(currentWorld.tiles.map(t=>t.id)).size!==areaById.size||currentWorld.tiles.some(t=>areaById.get(t.id)!==t.areaKm2||adjacencyById.get(t.id)!==JSON.stringify([...t.neighbors].sort())))throw Error("Permanent tile identity changed");
     if(typeof compatible!=="function")throw Error("Explicit geographic compatibility required");
     const split=reconcileRegionSovereignty(currentWorld.tiles,currentWorld.regions);
     const result=mergeCompatibleSmallRegions(currentWorld.tiles,split,(a,b,edges)=>compatible(a,b,edges,id=>{const {regionId,...physical}=tile(id);return physical;}));
     return {partition:result.partition,splits:split.snapshot().length-currentWorld.regions.length,merges:result.merges};
   },
   applyPartition(next,options){return applyTileOwnedPartition(world,next,options);}
 });
}
