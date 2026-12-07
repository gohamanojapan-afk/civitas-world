import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRegionPartition} from "../world/region-partition.mjs";
const earth=JSON.parse(readFileSync("world/data/earth-v1.json","utf8"));
const p=createRegionPartition(earth.tiles,earth.regions);
const by=new Map(earth.tiles.map(t=>[t.id,t]));
const fields=["population","food","assets","debts","military","reserves"];
const stocks=new Map(earth.tiles.map((t,i)=>[t.id,Object.fromEntries(fields.map((f,j)=>[f,(i+1)*(j+1)%10007]))]));
const totals=part=>part.aggregateTileStocks(stocks,fields).reduce((a,r)=>fields.map((f,i)=>a[i]+r.stocks[f]),fields.map(()=>0));
const originalTotals=totals(p);
const parts=[],changes=[],sourceIds=[];
for(const r of p.snapshot()){
  if(r.tileIds.length<2)continue;
  for(const k of r.tileIds){
    const rest=r.tileIds.filter(x=>x!==k),allowed=new Set(rest),seen=new Set([rest[0]]),q=[rest[0]];
    for(let i=0;i<q.length;i++)for(const n of by.get(q[i]).neighbors)if(allowed.has(n)&&!seen.has(n)){seen.add(n);q.push(n);}
    if(seen.size!==rest.length)continue;
    sourceIds.push(r.id);
    parts.push({id:r.id,tileIds:rest},{id:r.id+":split",tileIds:[k]});
    changes.push(r);
    break;
  }
}
const split=p.repartition(sourceIds,parts);
assert.deepEqual(totals(split),originalTotals);
assert.equal(split.snapshot().length,p.snapshot().length+changes.length);
const restored=split.repartition(parts.map(r=>r.id),changes);
assert.deepEqual(totals(restored),originalTotals);
const canonical=x=>x.snapshot().sort((a,b)=>a.id.localeCompare(b.id));
assert.deepEqual(canonical(restored),canonical(p));
assert.deepEqual(restored.regionEdges(),p.regionEdges());
const sample=changes[0],part=p.split(sample.id,parts.slice(0,2));
assert.deepEqual(canonical(part.merge(parts.slice(0,2).map(r=>r.id),sample.id)),canonical(p));
const t=[{id:"a",neighbors:["b"],legalOwnerId:"A",effectiveControllerId:"A"},{id:"b",neighbors:["a"],legalOwnerId:"B",effectiveControllerId:"B"}];
const s=createRegionPartition(t,[{id:"r1",tileIds:["a"]},{id:"r2",tileIds:["b"]}]);
assert.throws(()=>s.merge(["r1","r2"],"r1"),/sovereignty/);
t[1].legalOwnerId=t[1].effectiveControllerId="A";
assert.throws(()=>s.merge(["r1","r2"],"r1"),/sovereignty/);
assert.throws(()=>p.repartition([sample.id],[{id:"oops",tileIds:[]}]),/membership/);
console.log(JSON.stringify({tiles:earth.tiles.length,originalRegions:p.snapshot().length,splitRegions:split.snapshot().length,splitMergeTests:changes.length,integerStocksConserved:true,transportGraphRestored:true}));
