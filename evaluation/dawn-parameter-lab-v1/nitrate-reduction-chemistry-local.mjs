import assert from 'node:assert/strict';
import {nitrateReductionChemistryStep as reduce} from '../../engine/src/models/dawn-lab-nitrate-reduction-chemistry.mjs';
const start=performance.now(),N=.014007,W=(2*1.008+15.9994)/1000;
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<1e-10,`residual ${d}: ${a} vs ${b}`);}
function check(s,d,c=10){
 const before=structuredClone(s),z=reduce(s,{demand:d*N,costKJPerMolN:c}),t=z.state;
 const q=Math.min(d,s.nitrate/N,s.electronSupplyMol/8,s.protonSupplyMol/10,s.workKJ/c);
 const no=(s.nitrate-t.nitrate)/N,nh=(t.ammoniacalN-s.ammoniacalN)/N,w=(t.water-s.water)/W;
 assert.deepEqual(s,before);assert.notEqual(t,s);
 near(z.extentMolN,q);near(no,q);near(nh,q);near(w,3*q);
 near(no,nh);near(3*no,w);near(4*nh+2*w,z.protonsUsed);
 near(no+nh-z.protonsUsed+z.electronsUsed,0);
 near(z.electronsUsed,8*q);near(z.protonsUsed,10*q);near(z.waterProduced,3*q*W);
 near(s.electronSupplyMol-t.electronSupplyMol,z.electronsUsed);
 near(s.protonSupplyMol-t.protonSupplyMol,z.protonsUsed);
 near(s.acidEqMol-t.acidEqMol,z.protonsUsed);
 near(z.workUsed,c*q);near(s.workKJ-t.workKJ,z.workUsed);
 assert.ok(Object.entries(t).every(([k,v])=>Number.isFinite(v)&&(k==='acidEqMol'||v>=0)));
 if(q===0)assert.deepEqual(t,s);cases++;return t;
}
for(const n of [0,.5,2])for(const e of [0,4,24])for(const h of [0,6,30])for(const w of [0,3,30])for(const d of [0,1,3])
 check({nitrate:N*n,ammoniacalN:.2*N,water:.3*W,electronSupplyMol:e,protonSupplyMol:h,workKJ:w,acidEqMol:1},d);
const s={nitrate:2*N,ammoniacalN:0,water:0,electronSupplyMol:16,protonSupplyMol:20,workKJ:5,acidEqMol:-1};
const first=check(s,2,5),second=check(first,2,5);assert.deepEqual(first,second);
for(const k of Object.keys(s))for(const v of [NaN,Infinity])assert.throws(()=>reduce({...s,[k]:v},{demand:N,costKJPerMolN:10}),RangeError);
for(const k of Object.keys(s).filter(k=>k!=='acidEqMol'))assert.throws(()=>reduce({...s,[k]:-1},{demand:N,costKJPerMolN:10}),RangeError);
for(const c of [0,-1,NaN,Infinity,undefined])assert.throws(()=>reduce(s,{demand:N,costKJPerMolN:c}),RangeError);
for(const demand of [-1,NaN,Infinity])assert.throws(()=>reduce(s,{demand,costKJPerMolN:10}),RangeError);
const elapsedMs=performance.now()-start;
console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));
if(elapsedMs>=4500)console.warn('budget diagnostic: exceeded 1.5x target');
assert.ok(elapsedMs<3000,'3s target');
