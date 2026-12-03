import {sphericalGrid} from "../world/hex-grid.mjs";
import {readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const raw=await readFile("world/data/earth-v1.json");
const land=new Map(JSON.parse(raw).tiles.map(t=>[t.id,t]));
const all=sphericalGrid(100),by=new Map(all.map(t=>[t.id,t]));
assert.equal(by.size,100002);assert.equal(land.size,29136);
for(const [id,t] of land){
 const u=by.get(id);assert(u);
 assert(Math.abs(t.lat-u.lat)<1e-8 && Math.abs(t.lon-u.lon)<1e-8);
 assert.deepEqual([...t.neighbors].sort(),[...u.neighbors].sort());
}
const water=all.filter(t=>!land.has(t.id));
const edges=[],shore=[],adj=new Map(water.map(t=>[t.id,[]]));
function km(a,b){const p=a.lat*Math.PI/180,q=b.lat*Math.PI/180,dl=(b.lon-a.lon)*Math.PI/180;return 12742*Math.asin(Math.sqrt(Math.min(1,Math.sin((q-p)/2)**2+Math.cos(p)*Math.cos(q)*Math.sin(dl/2)**2)))}
for(const t of water){
 for(const id of t.neighbors){
  const u=by.get(id);assert(u.neighbors.includes(t.id));
  const distanceKm=km(t,u);assert(distanceKm>0&&distanceKm<200);
  if(land.has(id))shore.push({land:id,water:t.id,distanceKm});
  else {adj.get(t.id).push(id);if(t.id<id)edges.push({a:t.id,b:id,distanceKm});}
 }
}
assert.equal([...adj.values()].reduce((a,b)=>a+b.length,0),2*edges.length);
const seen=new Set(),components=[];
for(const t of water){if(seen.has(t.id))continue;const q=[t.id];seen.add(t.id);for(let i=0;i<q.length;i++)for(const n of adj.get(q[i]))if(!seen.has(n)){seen.add(n);q.push(n)}components.push(q.length)}
assert.equal(seen.size,water.length);
assert.equal(new Set(shore.map(e=>e.land)).size,3943);
const out={version:1,status:"water-center-topology-candidate",earthSha256:createHash("sha256").update(raw).digest("hex"),nodes:water.map(({id,lon,lat})=>({id,lon,lat})),edges,shore,method:"complement of existing land-center mesh; may include inland water or omitted land; no navigability inference"};
await writeFile("water-connectivity-local.json",JSON.stringify(out));
console.log(JSON.stringify({waterNodes:water.length,waterEdges:edges.length,shoreEdges:shore.length,components:components.sort((a,b)=>b-a)}));
