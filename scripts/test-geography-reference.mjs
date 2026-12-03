import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createGeographyReference} from "../world/geography-reference.mjs";
const load=n=>JSON.parse(readFileSync("world/data/"+n+"-v1.json","utf8"));
const earth=load("earth");
const names=["elevation","terrain","hydro-links","climate","soil-vegetation","landcover"];
const datasets=Object.fromEntries(names.map(n=>[n,load(n)]));
const ref=createGeographyReference(earth,datasets);
let checks=0;
for(const t of earth.tiles){
  assert(ref.hasTile(t.id));
  for(const n of names){assert.equal(ref.get(t.id,n).id,t.id);checks++;}
}
const id=earth.tiles[0].id;
const a=ref.get(id,"terrain");a.id="changed";
assert.equal(ref.get(id,"terrain").id,id);
assert.equal(ref.get(id,"unavailable"),null);
assert.throws(()=>ref.get("unknown","terrain"));
assert.throws(()=>createGeographyReference(earth,{bad:{tiles:[]}}));
console.log(JSON.stringify({referenceReads:checks,copyIsolation:true,missingDataset:null,invalidIdRejected:true}));

const original=datasets.terrain.tiles[0];
const saved=ref.get(original.id,"terrain");
original.id="mutated-source";
assert.deepEqual(ref.get(saved.id,"terrain"),saved);
const fixture={tiles:[{id:"a"}]};
const input={tiles:[{id:"a",nested:{values:[1,null,3]}}]};
const isolated=createGeographyReference(fixture,{sample:input});
input.tiles[0].nested.values[0]=99;
fixture.tiles[0].id="b";
assert.deepEqual(isolated.get("a","sample").nested.values,[1,null,3]);
const copy=isolated.get("a","sample");copy.nested.values.push(4);
assert.deepEqual(isolated.get("a","sample").nested.values,[1,null,3]);
assert.equal(isolated.hasTile("b"),false);
assert.throws(()=>createGeographyReference({tiles:[{id:"a"},{id:"a"}]},{}));
assert.throws(()=>createGeographyReference({tiles:[{id:"a"},{id:"b"}]},{bad:[{id:"a"},{id:"a"}]}));
console.log(JSON.stringify({inputSnapshotIsolation:true,nestedCopyIsolation:true,duplicateIdsRejected:true}));

for(const tile of earth.tiles)assert.equal(ref.scalar(tile.id,"elevation","elevationM"),ref.get(tile.id,"elevation").elevationM);
assert.equal(isolated.scalar("a","sample","missing"),null);
assert.throws(()=>isolated.scalar("a","sample","nested"));
assert.throws(()=>isolated.scalar("unknown","sample","id"));
console.log(JSON.stringify({scalarReads:earth.tiles.length,scalarObjectRejected:true}));

const {loadGeographyReference}=await import("../world/geography-reference.mjs");
const sequential=await loadGeographyReference(earth,names,async n=>load(n));
let sequentialReads=0;
for(const t of earth.tiles)for(const n of names){assert.deepEqual(sequential.get(t.id,n),ref.get(t.id,n));sequentialReads++;}
await assert.rejects(()=>loadGeographyReference(earth,["x","x"],async()=>[]));
await assert.rejects(()=>loadGeographyReference(earth,["x"],async()=>[]));
console.log(JSON.stringify({sequentialReads,sequentialEquivalence:true}));

const sequentialFixture={tiles:[{id:"a",nested:[1,null]}]};
const sequentialIsolated=await loadGeographyReference({tiles:[{id:"a"}]},["sample"],async()=>sequentialFixture);
sequentialFixture.tiles[0].nested[0]=99;
assert.deepEqual(sequentialIsolated.get("a","sample").nested,[1,null]);
assert.equal(sequentialIsolated.get("a","missing"),null);
assert.throws(()=>sequentialIsolated.get("bad","sample"));
console.log(JSON.stringify({sequentialIsolation:true,sharedIdentityImplementation:true}));
