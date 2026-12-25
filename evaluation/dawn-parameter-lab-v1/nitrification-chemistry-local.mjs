import assert from 'node:assert/strict';
import {nitrificationChemistryStep as step} from '../../engine/src/models/dawn-lab-nitrification-chemistry.mjs';
import {maintenancePathwayStep} from '../../engine/src/models/dawn-lab-microbial-maintenance-pathways.mjs';

// Deterministic one-compartment pulses, kg and mol (or all per identical unit area).
// 3s target, 4.5s diagnostic, 6s hard stop. No timestep/kinetics or RNG needed.
const start=performance.now(),N=.014007,O2=.0319988,W=.0180154,tol=1e-10;
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<tol,`${a} != ${b}, residual ${d}`);}
function totals(s){
 const a=s.ammonium/N,b=s.nitrite/N,c=s.nitrate/N,o=s.oxygen/O2,w=s.water/W;
 return [a+b+c,4*a+2*w+s.acidEqMol,2*b+3*c+2*o+w,a-b-c+s.acidEqMol];
}
function check(s,q){
 const before=structuredClone(s),z=step(s,q);
 assert.deepEqual(s,before);
 assert.ok(['ammonium','nitrite','nitrate','oxygen','water'].every(k=>Number.isFinite(z.state[k])&&z.state[k]>=0));
 totals(s).forEach((v,i)=>near(v,totals(z.state)[i]));
 const a=z.extentMol.ammonia,b=z.extentMol.nitrite;
 assert.ok(a>=0&&a<=Math.min(s.ammonium,q.ammonia)/N+tol&&b>=0&&b<=Math.min(s.nitrite,q.nitrite)/N+tol);
 near(z.waterProduced,a*W);near(z.state.water-s.water,z.waterProduced);
 near(z.acidProducedMol,2*a);near(z.state.acidEqMol-s.acidEqMol,z.acidProducedMol);
 near(z.oxygenUsed,(1.5*a+.5*b)*O2);
 near(z.state.nitrite,s.nitrite+(a-b)*N);
 near(z.state.nitrate,s.nitrate+b*N);
 if(!s.oxygen||(!a&&!b)){near(a+b,0);assert.deepEqual(z.state,s);}
 cases++;
 return z;
}
for(const a of [0,1,3])for(const b of [0,1,3])for(const o of [0,.25,2,8])for(const qa of [0,1,4])for(const qb of [0,1,4]){
 const s={ammonium:a*N,nitrite:b*N,nitrate:.2*N,oxygen:o*O2,water:.1*W,acidEqMol:-.5};
 const q={ammonia:qa*N,nitrite:qb*N},z=check(s,q);
 assert.deepEqual(z,step(s,{nitrite:q.nitrite,ammonia:q.ammonia}));
 if(o>=1.5*Math.min(a,qa)+.5*Math.min(b,qb)){near(z.extentMol.ammonia,Math.min(a,qa));near(z.extentMol.nitrite,Math.min(b,qb));}
 // Finite oxygen does not remain unused when another requested substrate can oxidize.
 if(z.state.oxygen>tol){near(z.extentMol.ammonia,Math.min(a,qa));near(z.extentMol.nitrite,Math.min(b,qb));}
}
const s={ammonium:N,nitrite:0,nitrate:0,oxygen:2*O2,water:0,acidEqMol:0};
const first=check(s,{ammonia:N,nitrite:N});
near(first.extentMol.ammonia,1);near(first.extentMol.nitrite,0);
const second=check(first.state,{ammonia:0,nitrite:N});
near(second.state.nitrate,N);near(second.state.oxygen,0);near(second.state.water,W);near(second.state.acidEqMol,2);
const shared=check({...s,nitrite:N,oxygen:O2},{ammonia:N,nitrite:N});
near(shared.extentMol.ammonia,.5);near(shared.extentMol.nitrite,.5);
const limited=check({...s,ammonium:.1*N,nitrite:N,oxygen:.5*O2},{ammonia:N,nitrite:N});
near(limited.extentMol.ammonia,.1);near(limited.extentMol.nitrite,.7);
for(const [guild,from,to,k] of [['ammonia','ammonium','nitrite',48/14],['nitrite','nitrite','nitrate',16/14]]){
 const legacy={ammonium:1,nitrite:1,nitrate:0,oxygen:.1};
 const x=maintenancePathwayStep(legacy,{guild,demand:1});
 near(x.extent,.1/k);near(x.state[from],1-.1/k);near(x.state[to],legacy[to]+.1/k);
 assert.equal(Object.hasOwn(x.state,'water'),false);assert.equal(Object.hasOwn(x.state,'acidEqMol'),false);
}
for(const invalid of [{...s,water:-1},{...s,acidEqMol:NaN},{...s,oxygen:Infinity}]){
 assert.throws(()=>step(invalid,{ammonia:N}),RangeError);
}
assert.throws(()=>step(s,{nitrite:-1}),RangeError);
const elapsedMs=performance.now()-start;
console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed,waterKgPerMol:W,acidMolPerMol:2}));
assert.ok(elapsedMs<3000);
