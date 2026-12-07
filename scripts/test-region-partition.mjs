import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRegionPartition,applyTileOwnedPartition,reconcileRegionSovereignty,proposeRegionStockMigration,mergeCompatibleSmallRegions} from "../world/region-partition.mjs";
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

assert.throws(()=>applyTileOwnedPartition(earth,split),/reconciled/);
const applied=applyTileOwnedPartition(earth,split,{regionOwnedStateAbsent:true});
assert.equal(applied.regions.length,6708);
assert.equal(applied.entities,earth.entities);
for(let i=0;i<earth.tiles.length;i++){
  const {regionId:oldId,...original}=earth.tiles[i];
  const {regionId:newId,...updated}=applied.tiles[i];
  assert.equal(newId,split.regionOf(original.id));
  assert.deepEqual(original,updated);
}
assert.throws(()=>applyTileOwnedPartition({...earth,regions:earth.regions.map(r=>({...r,stock:1}))},split,{regionOwnedStateAbsent:true}),/metadata/);
console.log("Explicit world partition application preserves all non-membership tile fields and entity registries");

const weighted=createRegionPartition([{id:"a",neighbors:["b"]},{id:"b",neighbors:["a"]}],[{id:"r",tileIds:["a","b"]}]);
assert.equal(weighted.aggregateIntensive(id=>({value:id==="a"?10:20,weight:id==="a"?1:3}))[0].value,17.5);
assert.deepEqual(weighted.aggregateIntensive(id=>({value:id==="a"?10:null,weight:1}))[0],{id:"r",value:10,observedWeight:1,totalWeight:2,coverage:.5,missingTiles:1,unknownWeightTiles:0});
assert.equal(weighted.aggregateIntensive(()=>({value:10,weight:null}))[0].coverage,null);
assert.equal(weighted.aggregateIntensive(()=>({value:null,weight:1}))[0].value,null);
assert.throws(()=>weighted.aggregateIntensive(()=>({value:10,weight:-1})),/weight/);

assert.deepEqual(canonical(reconcileRegionSovereignty(earth.tiles,earth.regions)),canonical(p));
const changedId=sample.tileIds[0],changedTiles=earth.tiles.map(t=>t.id===changedId?{...t,legalOwnerId:"fixture-owner",effectiveControllerId:"fixture-controller"}:t);
assert.throws(()=>createRegionPartition(changedTiles,earth.regions),/sovereignty/);
const reconciled=reconcileRegionSovereignty(changedTiles,earth.regions);
assert.deepEqual(totals(reconciled),originalTotals);
assert.equal(reconciled.snapshot().find(r=>r.id===reconciled.regionOf(changedId)).tileIds.length,1);
const reconciledWorld=applyTileOwnedPartition({...earth,tiles:changedTiles},reconciled,{regionOwnedStateAbsent:true});
assert.equal(reconciledWorld.tiles.find(t=>t.id===changedId).legalOwnerId,"fixture-owner");
assert.deepEqual(reconciledWorld.entities,earth.entities);
console.log(JSON.stringify({sovereigntyReconciled:true,originalRegions:earth.regions.length,newRegions:reconciledWorld.regions.length,stocksConserved:true}));

const allocations=new Map(earth.tiles.map(t=>[t.id,{...stocks.get(t.id),financial:BigInt(stocks.get(t.id).assets)*10000000000000000n}]));
const sourceStocks=new Map(p.aggregateTileStocks(stocks,fields).map(r=>[r.id,{...r.stocks,financial:BigInt(r.stocks.assets)*10000000000000000n}]));
const migrated=proposeRegionStockMigration(p,split,sourceStocks,allocations);
assert.equal(migrated.size,split.snapshot().length);
for(const r of split.aggregateTileStocks(stocks,fields))assert.deepEqual(migrated.get(r.id),{...r.stocks,financial:BigInt(r.stocks.assets)*10000000000000000n});
assert.deepEqual(proposeRegionStockMigration(split,p,migrated,allocations),sourceStocks);
const corrupt=new Map(allocations),key=earth.tiles[0].id;
corrupt.set(key,{...corrupt.get(key),food:corrupt.get(key).food+1});
assert.throws(()=>proposeRegionStockMigration(p,split,sourceStocks,corrupt),/not conserved/);
console.log(JSON.stringify({regionOwnedStockMigration:true,sourceRegions:sourceStocks.size,destinationRegions:migrated.size,bigintConserved:true}));

const repaired=mergeCompatibleSmallRegions(earth.tiles,split,(a,b)=>p.regionOf(a.tileIds[0])===p.regionOf(b.tileIds[0]));
assert.equal(repaired.merges,changes.length);
assert.deepEqual(canonical(repaired.partition),canonical(p));
assert.deepEqual(totals(repaired.partition),originalTotals);
assert.deepEqual(repaired.partition.regionEdges(),p.regionEdges());
assert.equal(mergeCompatibleSmallRegions(changedTiles,reconciled,()=>true).partition.snapshot().find(r=>r.tileIds.includes(changedId)).tileIds.length,1);
assert.equal(mergeCompatibleSmallRegions(earth.tiles,split,()=>false).merges,0);
console.log(JSON.stringify({adaptiveMergeCount:repaired.merges,restoredRegions:repaired.partition.snapshot().length,stocksConserved:true}));
