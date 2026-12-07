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
