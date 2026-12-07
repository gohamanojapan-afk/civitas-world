import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createBasinReference} from "../world/basin-reference.mjs";
const bytes=readFileSync("world/data/earth-v1.json"),earth=JSON.parse(bytes),data=JSON.parse(readFileSync("world/data/basins-v1.json"));
assert.equal(data.earthSha256,createHash("sha256").update(bytes).digest("hex"));
const ref=createBasinReference(earth,data);
let matched=0,ambiguous=0;
for(const t of data.tiles){const a=ref.tile(t.id);assert.deepEqual(a.basinIds,t.basinIds);matched+=a.basinIds.length>0;ambiguous+=a.basinIds.length>1;a.basinIds.push(-1);assert.deepEqual(ref.tile(t.id).basinIds,t.basinIds);}
for(const b of data.basins){assert.deepEqual(ref.basin(b.id),b);assert.equal(ref.basin(ref.terminal(b.id)).nextDown,0);if(b.nextDown)assert.equal(ref.terminal(b.id),ref.terminal(b.nextDown));}
assert.equal(matched,data.stats.matchedTiles);assert.equal(ambiguous,data.stats.ambiguousTiles);assert.throws(()=>ref.tile("unknown"));assert.equal(ref.basin(-1),null);
console.log(JSON.stringify({tiles:data.tiles.length,basins:data.basins.length,matched,ambiguous,readOnlyReference:true}));

 // Exercise malformed topology and explicit coverage states independently of source data.
const fixtureEarth={tiles:[{id:"a"},{id:"b"},{id:"c"}]};
const fixture={source:"HydroBASINS v1c standard level 6",basins:[
{id:1,nextDown:2,areaKm2:1,upstreamAreaKm2:1},
{id:2,nextDown:0,areaKm2:1,upstreamAreaKm2:2}
],tiles:[{id:"a",basinIds:[1]},{id:"b",basinIds:[]},{id:"c",basinIds:[1,2]}]};
const f=createBasinReference(fixtureEarth,fixture);
assert.equal(f.tile("a").status,"matched");
assert.equal(f.tile("b").status,"unmatched");
assert.equal(f.tile("c").status,"ambiguous");
assert.equal(f.terminal(1),2);
assert.equal(f.terminal(99),null);
fixture.basins[0].nextDown=99;
assert.equal(f.basin(1).nextDown,2);
assert.throws(()=>createBasinReference(fixtureEarth,fixture));
fixture.basins[0].nextDown=2;
fixture.basins[1].nextDown=1;
assert.throws(()=>createBasinReference(fixtureEarth,fixture));
fixture.basins[1].nextDown=0;
fixture.tiles[2].basinIds=[1,1];
assert.throws(()=>createBasinReference(fixtureEarth,fixture));
fixture.tiles.pop();
assert.throws(()=>createBasinReference(fixtureEarth,fixture));
console.log("Basin coverage and topology rejection fixtures passed");

let directEdges=0,memberships=0;
for(const b of data.basins){
 const path=ref.downstreamPath(b.id);
 assert.equal(path[0],b.id);assert.equal(path.at(-1),ref.terminal(b.id));
 for(let i=1;i<path.length;i++)assert.equal(ref.basin(path[i-1]).nextDown,path[i]);
 for(const k of ref.upstream(b.id)){assert.equal(ref.basin(k).nextDown,b.id);directEdges++;}
 for(const id of ref.memberTiles(b.id)){assert(ref.tile(id).basinIds.includes(b.id));memberships++;}
}
assert.equal(directEdges,data.stats.downstreamEdges);
assert.equal(memberships,data.tiles.reduce((s,t)=>s+t.basinIds.length,0));
console.log(JSON.stringify({directedBasinEdges:directEdges,basinTileMemberships:memberships,allPathsValidated:true}));
