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
