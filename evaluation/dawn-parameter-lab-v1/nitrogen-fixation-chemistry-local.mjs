import assert from 'node:assert/strict';
import {nitrogenFixationChemistryStep as fix} from '../../engine/src/models/dawn-lab-nitrogen-fixation-chemistry.mjs';
import {nitrogenFixationStep as legacy} from '../../engine/src/models/dawn-lab-nitrogen-fixation.mjs';
// Synthetic single-compartment pulse; kg elemental N, kg H2, mol equivalents, kJ.
const start=performance.now(),N=.014007,H2=.002016,cost=10;
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<1e-10,`residual ${d}: ${a} vs ${b}`);}
function check(s,d,c=cost){
 const before=structuredClone(s),z=fix(s,{demand:d*2*N,costKJPerMolN2:c}),t=z.state;
 const q=Math.min(d,s.n2/(2*N),s.electronSupplyMol/8,s.protonSupplyMol/8,s.workKJ/c);
 assert.deepEqual(s,before);assert.notEqual(t,s);
 near(z.extentMolN2,q);near(t.n2,s.n2-2*N*q);near(t.ammoniacalN,s.ammoniacalN+2*N*q);near(t.hydrogen,s.hydrogen+H2*q);
 near((s.n2+s.ammoniacalN)/N,(t.n2+t.ammoniacalN)/N);
 // Boundary H+ capacity is NOT a physical H stock. Count consumed protons exactly once.
 near(3*(t.ammoniacalN-s.ammoniacalN)/N+2*(t.hydrogen-s.hydrogen)/H2,z.protonsUsed);
 near(z.electronsUsed,8*q);near(z.protonsUsed,8*q);near(z.hydrogenProduced,H2*q);
 near(s.electronSupplyMol-t.electronSupplyMol,z.electronsUsed);
 near(s.protonSupplyMol-t.protonSupplyMol,z.protonsUsed);
 near(s.acidEqMol-t.acidEqMol,z.protonsUsed);
 near(t.acidEqMol-s.acidEqMol+z.electronsUsed,0); // signed charge including external electrons
 near(z.workUsed,c*q);near(s.workKJ-t.workKJ,z.workUsed);
 assert.ok(Object.entries(t).every(([k,v])=>Number.isFinite(v)&&(k==='acidEqMol'||v>=0)));
 if(q===0)assert.deepEqual(t,s);
 cases++;return t;
}
for(const n of [0,.5,2])for(const e of [0,4,24])for(const h of [0,6,24])for(const w of [0,3,30])for(const d of [0,1,3]){
 check({n2:2*N*n,ammoniacalN:.2*N,hydrogen:.3*H2,electronSupplyMol:e,protonSupplyMol:h,workKJ:w,acidEqMol:1},d);
}
// Repeated pulse with depleted work; no hidden replenishment or double debit.
const s={n2:4*N,ammoniacalN:0,hydrogen:0,electronSupplyMol:16,protonSupplyMol:16,workKJ:5,acidEqMol:-1};
const first=check(s,2,5),second=check(first,2,5);assert.deepEqual(first,second);
for(const k of Object.keys(s))for(const v of [NaN,Infinity])assert.throws(()=>fix({...s,[k]:v},{demand:N,costKJPerMolN2:cost}),RangeError);
for(const k of Object.keys(s).filter(k=>k!=='acidEqMol'))assert.throws(()=>fix({...s,[k]:-1},{demand:N,costKJPerMolN2:cost}),RangeError);
for(const c of [0,-1,NaN,Infinity,undefined])assert.throws(()=>fix(s,{demand:N,costKJPerMolN2:c}),RangeError);
for(const demand of [-1,NaN,Infinity])assert.throws(()=>fix(s,{demand,costKJPerMolN2:cost}),RangeError);
// Frozen legacy N-only kinetics: isolate fixation from growth, death and phosphate use.
const old={n2:1,labileC:1,co2:0,oxygen:.01,ammonium:0,phosphate:1,biomass:.1,deadC:0,deadN:0,deadP:0};
const oldBefore=structuredClone(old),l=legacy(old,{dt:1,growthUptakeRate:0,mortality:0});
const expected=Math.min(2*.1*(.01/(.001+.01))*(.01/(.01+.01)),1,1/6,.01/(6*32/12));
near(l.fixed,expected);near(l.state.ammonium,expected);near(l.state.labileC,1-6*expected);near(l.state.oxygen,.01-6*expected*32/12);
assert.deepEqual(old,oldBefore);Object.values(l.residual).forEach(v=>near(v,0));
const elapsedMs=performance.now()-start;
console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));
if(elapsedMs>=4500)console.warn('budget diagnostic: exceeded 1.5x target');
assert.ok(elapsedMs<3000,'3s target');
