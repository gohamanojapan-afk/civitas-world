import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';

// N4-ROAD-01: frozen terrain from terrain-drought.mjs @ bb59b34.
// Center graph only: not an intra-tile road geometry or a migration model.
const started=performance.now(), elevation=[600,300,100,700,500,250,90,800,600,350,150,80,650,450,180,70,500,200,60], river=new Set([2,6,10,14,17]);
const hex=[];
const radius=(q,r)=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));
for(let r=-2;r<=2;r++)for(let q=-2;q<=2;q++)if(radius(q,r)<=2)hex.push({q,r});
const tiles=hex.map(({q,r},id)=>({id,q,r,elevation:elevation[id],river:river.has(id),x:10*(q+r/2),y:10*Math.sqrt(3)*r/2}));
const edges=[];
for(const a of tiles)for(const b of tiles)if(a.id<b.id&&radius(a.q-b.q,a.r-b.r)===1){
  const along=a.river&&b.river;
  edges.push({u:a.id,v:b.id,along,cost:1+Math.abs(a.elevation-b.elevation)/500+(along?0:.4),km:10});
}
const masks=tiles.filter(t=>radius(t.q,t.r)<=1).map(t=>({center:t.id,dry:tiles.filter(s=>radius(s.q-t.q,s.r-t.r)<=1).map(s=>s.id)}));
assert.equal(tiles.length,19);assert.equal(edges.length,42);assert.equal(masks.length,7);
assert.ok(masks.every(m=>m.dry.length===7&&m.dry.includes(m.center)));
assert.equal(new Set(masks.map(m=>m.dry.join(','))).size,7);
assert.ok(edges.every(e=>Math.abs(Math.hypot(tiles[e.u].x-tiles[e.v].x,tiles[e.u].y-tiles[e.v].y)-10)<1e-10));
function makeNetwork(name,candidates,cap=Infinity){
  const degree=Array(19).fill(0),selected=[];
  for(const e of [...candidates].sort((a,b)=>a.cost-b.cost||a.u-b.u||a.v-b.v)){
    if(degree[e.u]>=cap||degree[e.v]>=cap)continue;
    selected.push(e);degree[e.u]++;degree[e.v]++;
  }
  const seen=new Set(),components=[];
  for(const t of tiles)if(!seen.has(t.id)){
    const queue=[t.id];seen.add(t.id);
    for(const u of queue)for(const e of selected){
      const v=e.u===u?e.v:e.v===u?e.u:-1;
      if(v!==-1&&!seen.has(v)){seen.add(v);queue.push(v);}
    }
    components.push(queue.length);
  }
  assert.equal(degree.reduce((a,b)=>a+b,0),selected.length*2);
  assert.equal(components.reduce((a,b)=>a+b,0),19);
  return {name,edges:selected,degree,components,stats:{edgeCount:selected.length,km:selected.length*10,meanCost:selected.length?selected.reduce((a,e)=>a+e.cost,0)/selected.length:null,degreeHistogram:Array.from({length:7},(_,d)=>degree.filter(x=>x===d).length),riverEdges:selected.filter(e=>e.along).length}};
}
const networks=[makeNetwork('all',edges),...([1.6,1.8,2.0].map(t=>makeNetwork('threshold-'+t,edges.filter(e=>e.cost<=t)))),makeNetwork('threshold-1.8-cap3',edges.filter(e=>e.cost<=1.8),3)];
assert.equal(networks[0].stats.edgeCount,42);assert.equal(networks[0].components.length,1);
assert.ok(networks[4].degree.every(d=>d<=3));
assert.ok(networks[1].edges.length<=networks[2].edges.length&&networks[2].edges.length<=networks[3].edges.length);
assert.ok(networks[2].edges.every(e=>e.cost<=1.8));
const elapsed=performance.now()-started;
if(elapsed>1500)console.warn('1.5x time budget',elapsed);
assert.ok(elapsed<=2000,'2x time budget');
const data={tiles,edges,masks,networks,parameters:{centerSpacingKm:10,thresholds:[1.6,1.8,2.0],cap:3,riverPenalty:.4,elevationScaleM:500}};
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(data,null,2)+'\n');
console.log(JSON.stringify({masks:masks.map(m=>m.center),networks:networks.map(n=>({name:n.name,...n.stats,components:n.components})),elapsedMs:elapsed}));
