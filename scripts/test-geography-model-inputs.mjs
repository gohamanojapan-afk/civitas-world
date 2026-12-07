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
 const a=first.permanentFrom,b=first.permanentTo;
 const metric=e=>({capacity:7,cost:e.distanceKm,time:e.distanceKm/20});
 const exact=adapter.permanentRoute(a,b,metric);
 assert(exact&&exact.steps.length>0&&exact.capacity===7);
 assert(Math.abs(exact.time-exact.distanceKm/20)<1e-8);
 assert.equal(adapter.permanentRoute(a,b,()=>({capacity:0,cost:1,time:1})),null);
 assert.equal(adapter.permanentRoute(a,a,metric).capacity,null);
 assert.throws(()=>adapter.permanentRoute(a,b,()=>({capacity:1,cost:1,time:-1})),/metric/);
 for(let i=0;i<exact.steps.length;i++){
   const s=exact.steps[i];
   assert.equal(s.from,i===0?a:exact.steps[i-1].to);
   assert.equal(s.fromRegion,runtime.partition.regionOf(s.from));
 }
 assert.equal(exact.steps.at(-1).to,b);
 console.log(JSON.stringify({permanentRouteSteps:exact.steps.length,zeroCapacityBlocked:true,routeCapacity:exact.capacity}));
}else assert.throws(()=>adapter.regionalRouteInput(()=>null),/unavailable/);
console.log(JSON.stringify({surfaceChecks,historyFixtureChecks:historyChecks,transportChecks,actualSurfaceData:!!source}));

// Regional boundary paths can connect even when the intermediate region has
// disconnected allowed links. Exact route must reject that false shortcut.
const tiles=[
 {id:"a",neighbors:["b"],areaKm2:1},{id:"b",neighbors:["a","c"],areaKm2:1},
 {id:"c",neighbors:["b","d"],areaKm2:1},{id:"d",neighbors:["c"],areaKm2:1}
];
const fixture={tiles,regions:[{id:"r1",tileIds:["a"]},{id:"r2",tileIds:["b","c"]},{id:"r3",tileIds:["d"]}]};
const physicalFixture={earthSha256:"fixture",edges:[{a:"a",b:"b",distanceKm:1},{a:"b",b:"c",distanceKm:1},{a:"c",b:"d",distanceKm:1}]};
const waterFixture={earthSha256:"fixture",nodes:[],edges:[],shore:[],permanentLandSurfaceReference:tiles.map(t=>({id:t.id,surfaceReference:"land"}))};
const fixtureRuntime=createGeographyRuntime(fixture,{physical:physicalFixture,water:waterFixture});
const fixtureAdapter=createGeographyModelInputs(fixture,fixtureRuntime);
const policy=(e,a,b)=>({capacity:([a,b].sort().join("")==="bc")?0:5,cost:1,time:1});
const boundary=fixtureAdapter.regionalRouteInput(policy);
assert(leastCostRoute(boundary.nodes,boundary.edges,"r1","r3"));
assert.equal(fixtureAdapter.permanentRoute("a","d",policy),null);
console.log("Exact permanent route rejects false regional shortcut");

const {cropOutput}=await import("../engine/src/models/sm04.mjs");
let agriculturalChecks=0;
for(const t of earth.tiles){
 const historic={id:t.id,total:t.areaKm2,land:t.areaKm2/2,cultivatedKm2:t.areaKm2/4,fertility:.5};
 const input=adapter.agriculturalInput(t.id,historic,(h,geo)=>{
   assert.equal(geo.id,h.id);
   return {potentialYieldPerKm2:100,temperatureSuitability:.5,inputFactor:1};
 });
 const result=cropOutput({...input,suitability:input.temperatureSuitability});
 assert(Math.abs(result-t.areaKm2*6.25)<1e-8*Math.max(1,result));
 agriculturalChecks++;
}
const sampleTile=earth.tiles[0];
assert.throws(()=>adapter.agriculturalInput(sampleTile.id,{id:sampleTile.id,total:sampleTile.areaKm2,land:0,cultivatedKm2:1,fertility:.5},()=>({potentialYieldPerKm2:1,temperatureSuitability:1})),/historical/);
console.log(JSON.stringify({agriculturalChecks,historicalFixtureOnly:true}));

const {loadGeographyRuntime}=await import("../world/load-geography-runtime.mjs");
const {commitAnnualTileAgriculture}=await import("../controller/annual-tile-agriculture.mjs");
const {ConservationLedger}=await import("../engine/src/engine/conservation.mjs");
const loaded=await loadGeographyRuntime(async p=>read(p),{local:{climate:"world/data/climate-v1.json"}});
const chosen=earth.tiles.filter(t=>loaded.runtime.tile(t.id).climate?.annualTemperatureC!==null).slice(0,2);
assert.equal(chosen.length,2);
const ids=chosen.map(t=>t.id);
let state={world:{...earth,year:0,tiles:earth.tiles.map(t=>ids.includes(t.id)?{...t,historicalLandKm2:t.areaKm2*.5,environment:{...t.environment,fertility:.5}}:t)},ledgerCheckpoint:new ConservationLedger({population:new Map(ids.map(id=>[id,1])),food:new Map(ids.map(id=>[id,0])),inTransit:new Map(),reserves:new Map(),accounts:new Map()}).checkpoint()};
const request=(id,t,ref)=>{
 assert.equal(ref.id,id);assert(ref.climate&&ref.soil&&ref.surfaceFractions);
 return {cultivatedKm2:1,potentialYieldPerKm2:1000,temperatureSuitability:1,input:{waterAvailable:1,waterDemand:1,inputs:{labor:1,seed:1,energy:1,materials:1},imports:0,exports:0,reserveRelease:0,loss:0,dailyEnergy:1},soil:{improvement:0,degradation:0},realized:{births:0,deaths:0,discarded:0}};
};
for(let year=0;year<2;year++){
 const requests=loaded.models.annualAgricultureRequests(state.world,ids,request);
 const previous=state;
 const result=commitAnnualTileAgriculture(state,year,requests);
 state=result.state;
 assert.equal(previous.world.year,year);
 assert.equal(state.world.year,year+1);
 assert.equal(state.ledgerCheckpoint.journal.length,year+1);
 assert.equal(state.world.tiles.length,29136);
 assert.equal(state.ledgerCheckpoint.state.population.get(ids[0]),1);
 assert(state.ledgerCheckpoint.state.food.get(ids[0])>=140);
}
assert.throws(()=>loaded.models.annualAgricultureRequests(state.world,ids,(id,t,r)=>({...request(id,t,r),cultivatedKm2:t.areaKm2})),/historical/);
console.log(JSON.stringify({actualGeographyAnnualController:true,activeTiles:ids.length,years:state.world.year,permanentTiles:state.world.tiles.length,historicalFixtureOnly:true}));

const repair=fixtureRuntime.repairRegions(fixture,(a,b,edges,read)=>edges.every(e=>read(e.a).id===e.a&&read(e.b).id===e.b));
assert.equal(repair.merges,2);
assert.equal(repair.partition.snapshot().length,1);
const political={...fixture,tiles:fixture.tiles.map(t=>t.id==="b"?{...t,legalOwnerId:"other"}:t)};
const protectedRepair=fixtureRuntime.repairRegions(political,()=>true);
assert.equal(protectedRepair.splits,1);
assert.equal(protectedRepair.partition.snapshot().find(r=>r.tileIds.includes("b")).tileIds.length,1);
assert.throws(()=>fixtureRuntime.repairRegions({...fixture,tiles:fixture.tiles.map(t=>t.id==="a"?{...t,neighbors:[]}:t)},()=>true),/identity/);

const {readLocalGeographyBundle}=await import("../world/local-geography-bundle.mjs");
const earthHash=read("world/data/surface-fractions-v1.json").earthSha256;
const bundle={version:1,kind:"civitas-local-geography",earthSha256:earthHash,references:{climate:read("world/data/climate-v1.json")}};
assert.equal(readLocalGeographyBundle(bundle,earthHash),bundle.references);
assert.throws(()=>readLocalGeographyBundle(bundle,"0".repeat(64)),/SHA256/);
assert.throws(()=>readLocalGeographyBundle({...bundle,references:{physical:{earthSha256:earthHash}}},earthHash),/Both/);
const bundled=await loadGeographyRuntime(async p=>p==="fixture-bundle"?bundle:read(p),{localBundle:"fixture-bundle"});
assert.deepEqual(bundled.runtime.tile(earth.tiles[0].id),loaded.runtime.tile(earth.tiles[0].id));
console.log(JSON.stringify({localBundleRead:true,permanentTiles:bundled.world.tiles.length}));

const {loadPrototypeGeography}=await import("../world/load-geography-runtime.mjs");
const {initializeScenarioState,advanceScenarioState}=await import("../controller/prototype-core.mjs");
const prototype=await loadPrototypeGeography(async p=>p==="fixture-bundle"?bundle:read(p),{localBundle:"fixture-bundle"});
const initial=initializeScenarioState(prototype,{activeTiles:4,seed:42});
const advanced=advanceScenarioState(initial,prototype,3);
assert.equal(initial.world.year,0);
assert.equal(advanced.world.year,3);
assert.equal(advanced.world.tiles.length,4);
assert.equal(advanced.ledgerCheckpoint.journal.length,3);
assert.equal(prototype.earth.tiles.length,29136);
for(const t of advanced.world.tiles)assert(prototype.runtime.tile(t.id).climate);
await assert.rejects(()=>loadGeographyRuntime(async p=>p==="bad-candidate"?{earthSha256:"0".repeat(64)}:read(p),{local:{regionCandidate:"bad-candidate"}}),/SHA256/);
console.log(JSON.stringify({prototypeGeographyBridge:true,activeTiles:4,years:3,permanentTiles:29136}));

const {settlementMarkers}=await import("../world/settlement-observer.mjs");
const t0=earth.tiles[0];
const settlementFixture={tiles:[t0],entities:{settlements:[{id:"fixture-settlement",tileId:t0.id,level:"settlement",name:"Fixture"}]}};
const marker=settlementMarkers(settlementFixture)[0];
assert.equal(marker.stage,0);
const grown=settlementMarkers({tiles:[{...t0,regionId:"new-region"}],entities:{settlements:[{...settlementFixture.entities.settlements[0],level:"large-city"}]}})[0];
assert.equal(grown.stage,6);
assert.equal(grown.regionId,"new-region");
for(const k of ["id","tileId","lon","lat"])assert.equal(grown[k],marker[k]);
assert.deepEqual(settlementMarkers({tiles:[t0],entities:{}}),[]);
assert.deepEqual(settlementMarkers({...settlementFixture,entities:{settlements:[{...settlementFixture.entities.settlements[0],status:"abandoned"}]}}),[]);
console.log(JSON.stringify({settlementObserver:true,stableSettlementLocation:true,fixtureOnly:true}));

const genesis=initializeScenarioState(prototype,{activeTiles:6,seed:42,international:true,genesis:true});
const originalMarkers=settlementMarkers(genesis.world);
assert.equal(originalMarkers.length,6);
assert.equal(new Set(originalMarkers.map(m=>m.tileId)).size,6);
assert(originalMarkers.every(m=>m.stage===null&&m.stageLabel==="原初都市・規模未分類"));
console.log(JSON.stringify({originalCityMarkers:originalMarkers.length,explicitUnclassifiedSize:true}));
