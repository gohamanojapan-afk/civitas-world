// GEO-09: one explicit runtime boundary for geography, transport and regions.
// Restricted reference datasets are supplied locally by the caller. No model
// coefficients, historical initialization or automatic state mutation.
import {createGeographyLabels} from "./geography-labels.mjs";
import {createIntegratedGeographyReference} from "./integrated-geography-reference.mjs";
import {createTransportReference} from "./transport-reference.mjs";
import {createRegionPartition,applyTileOwnedPartition} from "./region-partition.mjs";

export function createGeographyRuntime(world,{datasets={},basins=null,physical=null,water=null,regionCandidate=null,infrastructure=[],modernLabels=null}={}){
 if(infrastructure.length&&physical===null)throw Error("Transport reference required for infrastructure");
 if((physical===null)!==(water===null))throw Error("Both transport datasets required");
 const reference=createIntegratedGeographyReference(world,datasets,basins);
 const transport=physical===null?null:createTransportReference(world,physical,water,infrastructure);
 const labels=modernLabels===null?null:createGeographyLabels(world,modernLabels);
 const partition=createRegionPartition(world.tiles,world.regions);
 const candidate=regionCandidate===null?null:createRegionPartition(world.tiles,regionCandidate.regions);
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
 return Object.freeze({reference,transport,partition,candidate,tile,regionInfrastructure,
   searchModernGeography(query,limit){return labels?labels.search(query,limit):null;},
   route(start,end,access){if(!transport)throw Error("Transport reference unavailable");if(typeof access!=="function")throw Error("Explicit access policy required");return transport.route(start,end,(edge,from,to)=>access(edge,from,to,{fromSurface:transport.node(from).surfaceReference,toSurface:transport.node(to).surfaceReference,fromRegion:partition.regionOf(from),toRegion:partition.regionOf(to)}));},
   applyPartition(next,options){return applyTileOwnedPartition(world,next,options);}
 });
}
