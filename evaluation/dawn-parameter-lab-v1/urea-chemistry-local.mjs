import assert from 'node:assert/strict';
import {ureaHydrolysisChemistryStep as step,ureaHydrolysisStep as legacy} from '../../engine/src/models/dawn-lab-urea.mjs';
const start=performance.now(),N=.014007,C=.012011,W=.0180154;
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<1e-10);}
function totals(s){const u=s.ureaN/(2*N),a=s.ammoniacalN/N,c=s.inorganicC/C,w=s.water/W;return [u+c,2*u+a,4*u+3*a+2*w,u+2*c+w];}
for(const u of [0,.25,1,3])for(const w of [0,.1,1,4])for(const dt of [0,.1,1])for(const activity of [0,.5,1]){
 const s={ureaN:2*u*N,water:w*W,inorganicC:.2*C,ammoniacalN:.3*N,reactedWater:.1*W};
 const before=structuredClone(s),z=step(s,{dt,activity}),q=Math.min(u*(-Math.expm1(-4*activity*dt)),w);
 assert.deepEqual(s,before);near(z.released.N,2*q*N);near(z.released.C,q*C);near(z.released.water,q*W);
 totals(s).forEach((v,i)=>near(v,totals(z.state)[i]));
 near(z.state.reactedWater-s.reactedWater,z.released.water);
 assert.ok(Object.values(z.state).every(v=>Number.isFinite(v)&&v>=0));
 if(!q)assert.deepEqual(z.state,s);cases++;
}
const s={ureaN:1,water:1,inorganicC:0,ammoniacalN:0,reactedWater:0};
const z=legacy(s,{dt:1});near(z.released.C,z.released.N*12/28);near(z.released.water,z.released.N*18/28);
for(const bad of [{...s,water:-1},{...s,ureaN:NaN},{...s,reactedWater:Infinity}])assert.throws(()=>step(bad,{dt:1}),RangeError);
assert.throws(()=>step(s,{dt:1,activity:2}),RangeError);
const elapsedMs=performance.now()-start;console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));assert.ok(elapsedMs<3000);
