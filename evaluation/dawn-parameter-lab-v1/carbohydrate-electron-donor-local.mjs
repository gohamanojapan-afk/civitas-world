import assert from 'node:assert/strict';
import {carbohydrateElectronDonorStep as donor} from '../../engine/src/models/dawn-lab-carbohydrate-electron-donor.mjs';
const C=.012011,W=.0180154,start=performance.now();
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<1e-10,`residual ${d}`);}
function check(s,d){
 const before=structuredClone(s),z=donor(s,{demand:d*C}),t=z.state,q=Math.min(d,s.fuelC/C,s.water/W);
 const c=(s.fuelC-t.fuelC)/C,w=(s.water-t.water)/W,co=(t.co2C-s.co2C)/C,e=t.electronSupplyMol-s.electronSupplyMol,h=t.protonSupplyMol-s.protonSupplyMol;
 assert.deepEqual(s,before);assert.notEqual(t,s);
 near(z.extentMolC,q);near(c,q);near(w,q);near(co,q);near(c,co);near(c+w,2*co);near(2*c+2*w,h);near(h,e);near(e,4*q);near(t.acidEqMol-s.acidEqMol,h);
 near(z.carbonUsed,c*C);near(z.waterUsed,w*W);near(z.electronsProduced,e);near(z.protonsProduced,h);
 assert.ok(!Object.hasOwn(z,'energy'));assert.ok(Object.entries(t).every(([k,v])=>Number.isFinite(v)&&(k==='acidEqMol'||v>=0)));
 if(q===0)assert.deepEqual(t,s);cases++;return t;
}
for(const c of [0,.5,2])for(const w of [0,.25,3])for(const d of [0,1,4])for(const e of [0,2,10])for(const h of [0,3,12])
 check({fuelC:c*C,water:w*W,co2C:.2*C,electronSupplyMol:e,protonSupplyMol:h,acidEqMol:-1},d);
const s={fuelC:2*C,water:W,co2C:0,electronSupplyMol:0,protonSupplyMol:0,acidEqMol:0};
const a=check(s,3),b=check(a,3);assert.deepEqual(a,b);
for(const k of Object.keys(s))for(const v of [NaN,Infinity])assert.throws(()=>donor({...s,[k]:v},{demand:C}),RangeError);
for(const k of Object.keys(s).filter(k=>k!=='acidEqMol'))assert.throws(()=>donor({...s,[k]:-1},{demand:C}),RangeError);
for(const demand of [-1,NaN,Infinity])assert.throws(()=>donor(s,{demand}),RangeError);
const elapsedMs=performance.now()-start;
console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));
if(elapsedMs>=4500)console.warn('budget diagnostic: exceeded 1.5x target');
assert.ok(elapsedMs<3000,'3s target');
