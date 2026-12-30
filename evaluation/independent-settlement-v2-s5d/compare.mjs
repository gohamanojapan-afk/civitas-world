import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const [a,b]=process.argv.slice(2).map(p=>JSON.parse(readFileSync(p,'utf8')));
assert.equal(a.results.length,b.results.length);
const results=b.results.map((x,i)=>{
 const o=a.results[i];assert.equal(o.id,x.id);assert.equal(o.rows.length,x.rows.length);
 const delta=[];
 for(let j=0;j<x.rows.length;j++)for(const k of Object.keys(x.rows[j]))
  if(JSON.stringify(x.rows[j][k])!==JSON.stringify(o.rows[j][k]))
   delta.push({year:x.rows[j].year,key:k,old:o.rows[j][k],new:x.rows[j][k]});
 // This is the observed S5d diagnostic, not a desired future model invariant.
 assert.equal(delta.length,x.id==='scarce'?0:1);
 assert.ok(delta.every(d=>d.year===29&&d.key==='K'&&d.new<d.old));
 return {id:x.id,R:x.R,firstMigration:x.firstMigration,last:x.rows.at(-1),maxPop:x.maxPop,maxGoods:x.maxGoods,maxLabor:x.maxLabor,departures:x.rows.filter(r=>r.migrants).map(r=>[r.year,r.migrants]),delta};
});
console.log(JSON.stringify({elapsedMs:b.elapsedMs,results}));
