import {geometry} from './road-layer.mjs';
import {experiment} from './road-return.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const g=geometry(),cases=[['wet',()=>10],['dry',()=>0],['recovery',t=>t>=2&&t<7?0:10]];
const results=cases.map(([name,waterAt])=>{const x=experiment(g,{local:0,years:20,dt:.125,waterAt});for(const s of x.series){assert.deepEqual(s.flow,{cost:0,on:0,off:0});for(const p of s.parents.slice(1))assert.ok([...p.plant,...p.soil,...p.body,...p.reserve,...p.carrion,p.water].every(v=>v===0));}assert.equal(x.series.length,21);return {name,...x};});
const summary=results.map(x=>({name:x.name,max:x.max,ms:x.ms,initial:x.series[0].parents[0],final:x.series.at(-1).parents[0],minimumBody:[0,1,2].map(j=>Math.min(...x.series.map(s=>s.parents[0].body[j])))}));
console.log(JSON.stringify(summary));writeFileSync('road-return-local.json',JSON.stringify({summary,results}));
