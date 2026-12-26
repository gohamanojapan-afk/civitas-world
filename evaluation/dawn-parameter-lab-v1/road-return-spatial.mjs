import {geometry} from './road-layer.mjs';
import {experiment} from './road-return.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const g=geometry(),results=['none','C','F'].map(mode=>experiment(g,{mode,years:10,dt:.125,waterAt:()=>10}));
for(const x of results){assert.equal(x.series.length,11);assert.deepEqual(x.series[0],results[0].series[0]);}
const summary=results.map(x=>{const s=x.series.at(-1);return {mode:x.mode,max:x.max,ms:x.ms,flow:s.flow,plant:s.parents.reduce((a,p)=>a+p.plant[0],0),body:[0,1,2].map(j=>s.parents.reduce((a,p)=>a+p.body[j],0))};});
console.log(JSON.stringify(summary));writeFileSync('road-return-spatial.json',JSON.stringify({summary,results}));
