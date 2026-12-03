import {readFileSync} from "node:fs";
import {performance} from "node:perf_hooks";
import {createGeographyReference} from "../world/geography-reference.mjs";
const names=["elevation","terrain","hydro-links","climate","soil-vegetation","landcover"];
const load=n=>JSON.parse(readFileSync("world/data/"+n+"-v1.json","utf8"));
const earth=load("earth");
const data=Object.fromEntries(names.map(n=>[n,load(n)]));
global.gc?.();
const before=process.memoryUsage();
const start=performance.now();
const ref=createGeographyReference(earth,data);
const buildMs=performance.now()-start;
global.gc?.();
const after=process.memoryUsage();
const t=performance.now();
let reads=0;
for(const tile of earth.tiles)for(const name of names){
 if(ref.get(tile.id,name).id!==tile.id)throw Error("ID mismatch");
 reads++;
}
const readMs=performance.now()-t;
console.log(JSON.stringify({runtime:process.version,reads,buildMs,readMs,heapBefore:before.heapUsed,heapAfter:after.heapUsed,heapDelta:after.heapUsed-before.heapUsed,rssBefore:before.rss,rssAfter:after.rss,scope:"Node CI diagnostic; not browser or mobile"}));

const scalarStart=performance.now();
let scalarReads=0;
for(const tile of earth.tiles)for(const name of names){
 if(ref.scalar(tile.id,name,"id")!==tile.id)throw Error("Scalar ID mismatch");
 scalarReads++;
}
console.log(JSON.stringify({scalarReads,scalarMs:performance.now()-scalarStart,scope:"ID lookup microbenchmark; not model tick"}));
