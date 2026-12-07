import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {createGeographyRuntime} from "../world/geography-runtime.mjs";
import {createGeographyModelInputs} from "../world/geography-model-inputs.mjs";
import {terrainLayerProfile} from "../engine/src/models/land-resource-contract.mjs";
import {geographicAreaTransition} from "../engine/src/models/geographic-transition.mjs";
import {leastCostRoute} from "../engine/src/models/transport-network.mjs";
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const earth=read("world/data/earth-v1.json");
const source=["land-water-fractions-local.json","world/data/surface-fractions-v1.json"].find(existsSync);
const datasets=source?{"surface-fractions":read(source)}:{};
const physical=existsSync("physical-connectivity-local.json")?read("physical-connectivity-local.json"):null;
const water=existsSync("water-surface-connectivity-local.json")?read("water-surface-connectivity-local.json"):null;
const runtime=createGeographyRuntime(earth,{datasets,physical,water});
const adapter=createGeographyModelInputs(earth,runtime);
let surfaceChecks=0,historyChecks=0;
for(const t of earth.tiles){
 const surface=adapter.modernSurfaceLayer(t.id);
 if(source){
   const accepted=terrainLayerProfile(surface.layers,surface.total,surface.total*1e-10);
   assert.equal(accepted.surface.length,4);
   surfaceChecks++;
 }else assert.equal(surface,null);
 // Historical state is an explicit synthetic fixture, not historical inference.
 const state={id:t.id,total:t.areaKm2,land:t.areaKm2/2};
 const input=adapter.historicalAreaInput(t.id,state,{gained:0,lost:0});
 const next=geographicAreaTransition(input.id,input.total,input.land,input.gained,input.lost);
 assert.equal(next.id,t.id);
 assert.equal(next.land,state.land);
 assert.equal(next.land+next.water,t.areaKm2);
 historyChecks++;
}
assert.throws(()=>adapter.historicalAreaInput(earth.tiles[0].id,null,{gained:0,lost:0}),/historical/);
let transportChecks=0;
if(physical&&water){
 const network=adapter.regionalRouteInput(e=>({capacity:1,cost:e.distanceKm,time:e.distanceKm}));
 const first=network.edges[0];
 const result=leastCostRoute(network.nodes,network.edges,first.from,first.to);
 assert(result&&result.capacity===1&&result.cost<=first.cost);
 transportChecks=network.edges.length;
}else assert.throws(()=>adapter.regionalRouteInput(()=>null),/unavailable/);
console.log(JSON.stringify({surfaceChecks,historyFixtureChecks:historyChecks,transportChecks,actualSurfaceData:!!source}));
