import assert from 'node:assert/strict';
import {evaluatePhases56 as run,optimizeIndustryLuxury as opt} from '../engine/src/models/independent-settlement-v2.mjs';
const start=performance.now();
const base={N:20,K:20,S:1,R:[4.5,4.5,4.5],V:[20,20,20]};
const cases=[
 {name:'balanced with food buffer',input:base,D:[20,20,20]},
 {name:'proportional shortages',input:{N:90,K:90,S:1,R:[6,3,1],V:[90,90,90]},D:[180,120,80]},
 {name:'zero industrial potential, flat objective',input:{...base,R:[4.5,0,4.5]},D:[20,20,20]},
 {name:'no production at happiness zero',input:{...base,S:0},D:[20,20,20]},
 {name:'current happiness vs next happiness',input:{...base,S:2},D:[20,20,20]}
];
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
let maxLaborResidual=0;
const results=cases.map(({name,input,D})=>{
 const before=JSON.stringify({input,D}),y=run(input,D);
 near(y.extra.reduce((s,v)=>s+v,0)+y.unassigned,y.U);
 maxLaborResidual=Math.max(maxLaborResidual,Math.abs(y.budgetResidual));
 y.production.forEach((v,i)=>{near(v,(y.Lbase[i]+y.extra[i])*input.R[i]*input.S);near(y.projected[i],y.remaining[i]+v);assert.ok(v>=0&&y.extra[i]>=0);});
 assert.equal(JSON.stringify({input,D}),before);assert.deepEqual(run(input,D),y);
 return {name,result:y};
});
const a=results[0].result;near(a.projected[0],20.4);near(a.extra[1],a.extra[2]);near(a.unassigned,0);
const b=results[1].result;[10/3,20/3,20].forEach((x,i)=>near(b.allocationA[i],x));near(b.allocationFood,0);
const c=results[2].result;assert.equal(c.flatObjective,true);near(c.extra[1],0);near(c.unproducible[1],20);assert.ok(c.unassigned>0);
const d=results[3].result;near(d.unassigned,d.U);assert.deepEqual(d.production,[0,0,0]);assert.equal(d.flatObjective,true);
near(results[4].result.p[0],9);
const optCases=[[40,30,10,1,1,10,30],[10,100,0,1,1,0,10],[10,0,100,1,1,10,0],[10,10,5,0,2,0,10],[10,10,5,2,0,10,0],[10,0,5,0,2,0,0],[20,15,5,2,3, (20+5/3-15/2)/2,20-(20+5/3-15/2)/2]];
for(const [W,I,Q,pI,pQ,x,z] of optCases){const y=opt(W,I,Q,pI,pQ);near(y.I,x);near(y.Q,z);near(y.I+y.Q+y.unassigned,W);const product=(I+pI*y.I)*(Q+pQ*y.Q);for(let n=0;n<=100;n++){const t=W*n/100;assert.ok(product+1e-10>=(I+pI*t)*(Q+pQ*(W-t)));}}
assert.throws(()=>run(base),RangeError);
const elapsedMs=performance.now()-start;assert.ok(elapsedMs<2000,'budget exceeded');
console.log(JSON.stringify({results,optimizerCases:optCases.length,maxLaborResidual,elapsedMs},null,2));
