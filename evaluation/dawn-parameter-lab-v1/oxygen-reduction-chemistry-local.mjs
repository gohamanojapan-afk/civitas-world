import assert from 'node:assert/strict';
import {oxygenReductionChemistryStep as reduce} from '../../engine/src/models/dawn-lab-oxygen-reduction-chemistry.mjs';
import {carbohydrateElectronDonorStep as donor} from '../../engine/src/models/dawn-lab-carbohydrate-electron-donor.mjs';
import {carbohydrateOxidationStep as full} from '../../engine/src/models/dawn-lab-carbon-oxidation.mjs';
const O=.0319988,W=.0180154,C=.012011,start=performance.now();
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<1e-10,`residual ${d}`);}
function check(s,d){
 const before=structuredClone(s),z=reduce(s,{demandMolO2:d}),t=z.state,q=Math.min(d,s.oxygen/O,s.electronSupplyMol/4,s.protonSupplyMol/4);
 const o=(s.oxygen-t.oxygen)/O,w=(t.water-s.water)/W,e=s.electronSupplyMol-t.electronSupplyMol,h=s.protonSupplyMol-t.protonSupplyMol;
 near(z.extentMolO2,q);near(o,q);near(w,2*o);near(h,2*w);near(e,h);near(s.acidEqMol-t.acidEqMol,h);
 near(z.oxygenUsed,o*O);near(z.waterProduced,w*W);near(z.electronsUsed,e);near(z.protonsUsed,h);
 assert.deepEqual(s,before);assert.notEqual(s,t);assert.ok(!Object.hasOwn(z,'energy'));
 assert.ok(Object.entries(t).every(([k,v])=>Number.isFinite(v)&&(k==='acidEqMol'||v>=0)));
 if(q===0)assert.deepEqual(s,t);cases++;return t;
}
for(const o of [0,.5,2])for(const e of [0,2,12])for(const h of [0,3,16])for(const d of [0,1,4])for(const w of [0,.5,3])
 check({oxygen:o*O,water:w*W,electronSupplyMol:e,protonSupplyMol:h,acidEqMol:-1},d);
const s={oxygen:2*O,water:0,electronSupplyMol:4,protonSupplyMol:8,acidEqMol:0};
const a=check(s,3);assert.deepEqual(check(a,3),a);
for(const c of [0,.5,2])for(const o of [0,.25,3])for(const d of [0,1,4]){
 const initial={fuelC:c*C,oxygen:o*O,co2C:0,water:5*W,electronSupplyMol:0,protonSupplyMol:0,acidEqMol:0};
 // Reserve the common extent before staged half reactions; no excess donor oxidation.
 const q=Math.min(c,o,d);
 const mid=donor(initial,{demand:q*C}).state;
 const end=reduce(mid,{demandMolO2:q}).state;
 const ref=full(initial,{demand:d*C}).state;
 for(const k of ['fuelC','oxygen','co2C','water'])near(end[k],ref[k]);
 for(const k of ['electronSupplyMol','protonSupplyMol','acidEqMol'])near(end[k],0);
 cases++;
}
for(const k of Object.keys(s))for(const v of [NaN,Infinity])assert.throws(()=>reduce({...s,[k]:v},{demandMolO2:1}),RangeError);
for(const k of Object.keys(s).filter(k=>k!=='acidEqMol'))assert.throws(()=>reduce({...s,[k]:-1},{demandMolO2:1}),RangeError);
for(const demandMolO2 of [-1,NaN,Infinity])assert.throws(()=>reduce(s,{demandMolO2}),RangeError);
const elapsedMs=performance.now()-start;
console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));
if(elapsedMs>=4500)console.warn('budget diagnostic');
assert.ok(elapsedMs<3000,'3s target');
