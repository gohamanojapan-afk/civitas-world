import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {createTransportReference} from "../world/transport-reference.mjs";
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const earth=read("world/data/earth-v1.json"),physical=read("physical-connectivity-local.json"),water=read("water-surface-connectivity-local.json");
assert.equal(physical.earthSha256,createHash("sha256").update(readFileSync("world/data/earth-v1.json")).digest("hex"));
const ref=createTransportReference(earth,physical,water);
assert.deepEqual(ref.counts(),{nodes:100002,edges:300000});
const groups=[...physical.components].sort((a,b)=>b.length-a.length);
const a=groups[0][0],b=groups[1][0],c=groups[0].at(-1);
const landOnly=e=>e.mode==="land"?e.distanceKm:null,geometry=e=>e.distanceKm;
assert.throws(()=>ref.route(a,b),/access/);
assert.equal(ref.route(a,b,landOnly),null);
assert(ref.route(a,c,landOnly));
const route=ref.route(a,b,geometry),reverse=ref.route(b,a,geometry);
assert(route&&reverse&&Math.abs(route.cost-reverse.cost)<1e-6);
assert(route.steps.filter(e=>e.mode==="transition").length>=2);
assert.equal(ref.route(a,a,geometry).cost,0);
assert.equal(ref.route(a,b,()=>null),null);
assert.throws(()=>ref.route(a,b,()=>-1),/cost/);
assert.equal(ref.edge(a,a),null);
const coast=water.shore.find(e=>e.waterSurfaceReference==="land");
assert(coast);
assert.equal(ref.node(coast.water).surfaceReference,"land");
const copy=ref.node(a);copy.lat=999;assert.notEqual(ref.node(a).lat,999);
console.log(JSON.stringify({counts:ref.counts(),landOnlyDisconnected:true,geometricDistanceKm:route.distanceKm,geometricSteps:route.steps.length,accessPolicyRequired:true,reverseSymmetry:true}));

const {createGeographyRuntime}=await import("../world/geography-runtime.mjs");
const datasets=Object.fromEntries(["terrain","climate","soil-vegetation","landcover","hydro-links"].map(n=>[n,read("world/data/"+n+"-v1.json")]));
if(existsSync("land-water-fractions-local.json"))datasets["surface-fractions"]=read("land-water-fractions-local.json");
const modernLabels=existsSync("world/data/modern-labels-v1.json")?read("world/data/modern-labels-v1.json"):null;
const runtime=createGeographyRuntime(earth,{datasets,physical,water,modernLabels});
if(modernLabels){
 assert.equal(runtime.tile(a).modernGeography.id,a);
 assert(runtime.searchModernGeography("日本").length>0);
}
if(datasets["surface-fractions"]){
 assert.equal(datasets["surface-fractions"].earthSha256,physical.earthSha256);
 for(const t of earth.tiles){
  const f=runtime.tile(t.id).surfaceFractions;
  assert(Math.abs(f.landFraction+f.lakeFraction+f.oceanFraction+f.unresolvedFraction-1)<1e-10);
 }
}
assert.equal(runtime.tile(a).soil.id,a);
assert.equal(runtime.tile(a).hydrography.id,a);
assert.equal(runtime.tile(a).climate.id,a);
assert.equal(runtime.tile(a).surface,ref.node(a).surfaceReference);
const candidate=runtime.route(a,b,geometry);
assert(Math.abs(candidate.cost-route.cost)<1e-6);
const oceanEdge=water.edges.find(e=>e.surfaceReference==="ocean-endpoints");
const oceanRoute=runtime.route(oceanEdge.a,oceanEdge.b,(e,from,to,ctx)=>e.mode==="water"&&ctx.fromSurface==="ocean"&&ctx.toSurface==="ocean"?e.distanceKm:null);
assert(oceanRoute);
assert.equal(runtime.route(coast.water,oceanEdge.b,(e,from,to,ctx)=>ctx.fromSurface==="ocean"&&ctx.toSurface==="ocean"?e.distanceKm:null),null);
const routeRecord={id:"fixture-infrastructure",tileIds:[a,c,b]};
const before=runtime.regionInfrastructure([routeRecord]);
assert.equal(before.internal.length+before.links.reduce((s,l)=>s+l.segments.length,0),2);
const original=runtime.partition.snapshot().find(r=>r.tileIds.length===2);
if(original){
 const split=runtime.partition.split(original.id,original.tileIds.map((id,i)=>({id:original.id+":part:"+i,tileIds:[id]})));
 const next=runtime.applyPartition(split,{regionOwnedStateAbsent:true});
 const updated=createGeographyRuntime(next);
 const after=updated.regionInfrastructure([routeRecord]);
 assert.equal(after.internal.length+after.links.reduce((s,l)=>s+l.segments.length,0),2);
 assert.deepEqual(routeRecord.tileIds,[a,c,b]);
}
console.log("Runtime combined geographic layers, route policy and permanent infrastructure aggregation");

const bridge={id:"fixture-bridge",kind:"bridge",a,b,distanceKm:100,directed:true};
const extended=createTransportReference(earth,physical,water,[bridge]);
assert.equal(extended.route(a,b,e=>e.mode==="infrastructure"?e.distanceKm:null).steps[0].infrastructureId,bridge.id);
assert.equal(extended.route(b,a,e=>e.mode==="infrastructure"?e.distanceKm:null),null);
assert.equal(extended.infrastructure(bridge.id).kind,"bridge");
assert.throws(()=>createTransportReference(earth,physical,water,[bridge,bridge]),/infrastructure/);

const regional=runtime.regionalClimate({landOnly:false});
assert.equal(regional.length,earth.regions.length);
const totalArea=earth.tiles.reduce((s,t)=>s+t.areaKm2,0);
assert(Math.abs(regional.reduce((s,r)=>s+r.temperatureC.totalWeight,0)-totalArea)<1e-5*totalArea);
const climateBy=new Map(datasets.climate.tiles.map(t=>[t.id,t]));
const areaBy=new Map(earth.tiles.map(t=>[t.id,t.areaKm2]));
for(const [field,result] of [["annualTemperatureC","temperatureC"],["annualPrecipitationMm","precipitationMm"]]){
 let numerator=0,weight=0;
 for(const t of earth.tiles){const v=climateBy.get(t.id)[field];if(v!==null){numerator+=v*t.areaKm2;weight+=t.areaKm2;}}
 const reconstructed=regional.reduce((s,r)=>s+(r[result].value===null?0:r[result].value*r[result].observedWeight),0);
 assert(Math.abs(reconstructed-numerator)<1e-8*Math.max(1,Math.abs(numerator)));
 assert(Math.abs(regional.reduce((s,r)=>s+r[result].observedWeight,0)-weight)<1e-8*weight);
}
if(datasets["surface-fractions"]){
 const fractions=new Map(datasets["surface-fractions"].tiles.map(t=>[t.id,t.landFraction]));
 const land=runtime.regionalClimate();
 const area=earth.tiles.reduce((s,t)=>s+t.areaKm2*fractions.get(t.id),0);
 assert(Math.abs(land.reduce((s,r)=>s+r.temperatureC.totalWeight,0)-area)<1e-8*area);
}
const metric=(e,from,to)=>({capacity:1,cost:e.distanceKm,time:e.distanceKm});
const network=runtime.regionalTransport(metric);
const crossEdges=runtime.partition.regionEdges().reduce((s,r)=>s+r.tileEdges.length,0);
assert.equal(network.reduce((s,g)=>s+g.connections.length,0),2*crossEdges);
assert.equal(network.reduce((s,g)=>s+g.parallelCapacity,0),2*crossEdges);
assert.deepEqual(runtime.regionalTransport(()=>null),[]);
assert.throws(()=>runtime.regionalTransport(()=>({capacity:-1,cost:1,time:1})),/metric/);
console.log(JSON.stringify({regionalClimate:regional.length,regionalDirectedLinks:network.length,regionalPermanentConnections:2*crossEdges,weightedClimateConserved:true}));

if(physical.arcSurfaceMethod&&water.arcSurfaceMethod){
 let mixed=0,checked=0;
 for(const [rows,ends] of [[physical.edges,["a","b"]],[water.edges,["a","b"]],[water.shore,["land","water"]]]){
  for(const row of rows){
   const samples=row.arcSurfaceSamples;
   assert.equal(Object.values(samples).reduce((s,n)=>s+n,0),17);
   assert(Object.values(samples).every(n=>Number.isInteger(n)&&n>=0));
   if(Object.values(samples).filter(n=>n>0).length>1)mixed++;
   assert.deepEqual(ref.edge(row[ends[0]],row[ends[1]]).arcSurfaceSamples,samples);
   checked++;
  }
 }
 assert.equal(checked,300000);
 assert(mixed>0);
 console.log(JSON.stringify({surfaceArcEdges:checked,mixedSurfaceArcEdges:mixed}));
}
