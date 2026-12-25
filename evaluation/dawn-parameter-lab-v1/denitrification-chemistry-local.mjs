import {nitrificationChemistryStep as nitrify} from '../../engine/src/models/dawn-lab-nitrification-chemistry.mjs';
import assert from 'node:assert/strict';
import {denitrificationChemistryStep as step} from '../../engine/src/models/dawn-lab-denitrification-chemistry.mjs';
import {maintenancePathwayStep} from '../../engine/src/models/dawn-lab-microbial-maintenance-pathways.mjs';
const start=performance.now(),N=.014007,C=.012011,W=.0180154;
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<1e-10);}
function totals(s){const f=s.fuelC/C,n=s.nitrate/N,c=s.co2C/C,w=s.water/W;return [f+c,n+s.n2/N,2*f+2*w+s.acidEqMol,f+3*n+2*c+w,-n+s.acidEqMol];}
for(const f of [0,.25,1,5])for(const n of [0,.5,2])for(const d of [0,.25,4])for(const acid of [-2,0,3]){
 const s={fuelC:f*C,nitrate:n*N,n2:.1*N,co2C:.2*C,water:.3*W,acidEqMol:acid};
 const before=structuredClone(s),z=step(s,{demand:d*N,protonBoundary:'prescribed'}),q=Math.min(f/1.25,n,d);
 assert.deepEqual(s,before);near(z.extentMol,q);near(z.waterProduced,1.75*q*W);near(z.carbonUsed,1.25*q*C);near(z.acidConsumedMol,q);
 totals(s).forEach((v,i)=>near(v,totals(z.state)[i]));
 assert.ok(Object.entries(z.state).every(([k,v])=>Number.isFinite(v)&&(k==='acidEqMol'||v>=0)));
 if(!q)assert.deepEqual(z.state,s);
 cases++;
}
const s={fuelC:C,nitrate:N,n2:0,co2C:0,water:0,acidEqMol:0};
assert.throws(()=>step(s,{demand:N}),RangeError);
for(const bad of [{...s,fuelC:-1},{...s,acidEqMol:NaN},{...s,water:Infinity}])assert.throws(()=>step(bad,{demand:N,protonBoundary:'prescribed'}),RangeError);
assert.throws(()=>step(s,{demand:-1,protonBoundary:'prescribed'}),RangeError);
const legacy=maintenancePathwayStep({labileC:1,nitrate:1,co2:0,n2:0},{guild:'denitrifier',demand:1});
near(legacy.state.n2,14/15);near(legacy.state.co2,1);
// Sequential stages, no reuse within a stage.
for(const a of [0,1,3])for(const o of [0,1,6])for(const f of [0,1,5]){
 const s={ammonium:a*N,nitrite:0,nitrate:0,oxygen:o*.0319988,fuelC:f*C,n2:0,co2C:0,water:0,acidEqMol:0};
 const all=x=>{const t=totals(x);t[1]+=(x.ammonium+x.nitrite)/N;t[2]+=4*x.ammonium/N;t[3]+=2*x.nitrite/N+2*x.oxygen/.0319988;t[4]+=(x.ammonium-x.nitrite)/N;return t;};
 const x=nitrify(s,{ammonia:a*N,nitrite:a*N});near(x.extentMol.nitrite,0);
 const y=nitrify(x.state,{nitrite:a*N});
 const z=step(y.state,{demand:a*N,protonBoundary:'prescribed'});
 all(s).forEach((v,i)=>near(v,all(z.state)[i]));
 near(z.state.water/W,x.extentMol.ammonia+1.75*z.extentMol);
 near(z.state.acidEqMol,2*x.extentMol.ammonia-z.extentMol);
 cases++;
}
const elapsedMs=performance.now()-start;console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));assert.ok(elapsedMs<3000);
