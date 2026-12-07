// Explicit loader for existing versioned geographic references. The caller
// supplies local restricted files; no implicit external network access.
import {readLocalGeographyBundle} from "./local-geography-bundle.mjs";
import {createGeographyRuntime} from "./geography-runtime.mjs";
import {createRegionPartition,applyTileOwnedPartition} from "./region-partition.mjs";
import {createGeographyModelInputs} from "./geography-model-inputs.mjs";
export async function loadGeographyRuntime(read,{world=null,local={},infrastructure=[],activateInitialRegions=false,localBundle=null}={}){
 if(typeof read!=="function")throw Error("Reference reader required");
 const earth=await read("world/data/earth-v1.json");
 let target=world??earth;
 if(activateInitialRegions&&(world!==null||(local.regionCandidate==null&&localBundle===null)))throw Error("Initial region activation requires new fixed world and local candidate");
 const by=new Map(earth.tiles.map(t=>[t.id,t]));
 if(target.tiles.length!==by.size||new Set(target.tiles.map(t=>t.id)).size!==by.size)throw Error("Permanent geometry identity mismatch");
 for(const t of target.tiles){
   const e=by.get(t.id);
   if(!e||t.areaKm2!==e.areaKm2||t.lon!==e.lon||t.lat!==e.lat||JSON.stringify(t.ring)!==JSON.stringify(e.ring)||JSON.stringify([...t.neighbors].sort())!==JSON.stringify([...e.neighbors].sort()))throw Error("Permanent geometry changed: "+t.id);
 }
 const datasets={};
 for(const key of ["terrain","soil-vegetation","landcover","hydro-links","surface-fractions"])datasets[key]=await read("world/data/"+key+"-v1.json");
 const bundle=localBundle===null?{}:readLocalGeographyBundle(await read(localBundle),datasets["surface-fractions"].earthSha256);
 async function optional(key){if(local[key]!=null&&Object.hasOwn(bundle,key))throw Error("Duplicate local reference "+key);return local[key]!=null?await read(local[key]):bundle[key];}
 for(const key of ["climate","resources"]){const data=await optional(key);if(data!==undefined)datasets[key]=data;}
 const modernLabels=await read("world/data/modern-labels-v1.json");
 const extras={};for(const key of ["basins","physical","water","regionCandidate"]){const data=await optional(key);if(data!==undefined)extras[key]=data;}
 if(activateInitialRegions){
   if(!extras.regionCandidate)throw Error("Missing local initial region candidate");
   const partition=createRegionPartition(target.tiles,extras.regionCandidate.regions);
   target=applyTileOwnedPartition(target,partition,{regionOwnedStateAbsent:true});
 }
 const runtime=createGeographyRuntime(target,{datasets,modernLabels,infrastructure,...extras});
 return {world:target,runtime,models:createGeographyModelInputs(target,runtime)};
}
