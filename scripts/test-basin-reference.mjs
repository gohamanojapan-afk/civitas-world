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
