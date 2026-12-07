// Explicit loader for existing versioned geographic references. The caller
// supplies local restricted files; no implicit external network access.
import {createGeographyRuntime} from "./geography-runtime.mjs";
import {createGeographyModelInputs} from "./geography-model-inputs.mjs";
export async function loadGeographyRuntime(read,{world=null,local={},infrastructure=[]}={}){
 if(typeof read!=="function")throw Error("Reference reader required");
 const earth=await read("world/data/earth-v1.json");
 const target=world??earth;
 const by=new Map(earth.tiles.map(t=>[t.id,t]));
 if(target.tiles.length!==by.size||new Set(target.tiles.map(t=>t.id)).size!==by.size)throw Error("Permanent geometry identity mismatch");
 for(const t of target.tiles){
   const e=by.get(t.id);
   if(!e||t.areaKm2!==e.areaKm2||t.lon!==e.lon||t.lat!==e.lat||JSON.stringify(t.ring)!==JSON.stringify(e.ring)||JSON.stringify([...t.neighbors].sort())!==JSON.stringify([...e.neighbors].sort()))throw Error("Permanent geometry changed: "+t.id);
 }
 const datasets={};
 for(const key of ["terrain","soil-vegetation","landcover","hydro-links","surface-fractions"])datasets[key]=await read("world/data/"+key+"-v1.json");
 for(const key of ["climate","resources"])if(local[key]!=null)datasets[key]=await read(local[key]);
 const modernLabels=await read("world/data/modern-labels-v1.json");
 const extras={};for(const key of ["basins","physical","water","regionCandidate"])if(local[key]!=null)extras[key]=await read(local[key]);
 const runtime=createGeographyRuntime(target,{datasets,modernLabels,infrastructure,...extras});
 return {world:target,runtime,models:createGeographyModelInputs(target,runtime)};
}
