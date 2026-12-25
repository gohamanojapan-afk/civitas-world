import assert from 'node:assert/strict';
import {organicNitrogenAssimilationStep as step} from '../../engine/src/models/dawn-lab-organic-nitrogen-assimilation.mjs';
const C=5*.012011,N=.014007,W=.0180154,start=performance.now();
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<1e-10, 'residual '+d);}
for(const c of [0,1,4])for(const n4 of [0,1,3])for(const n3 of [0,1,3])for(const e of [0,2,8])for(const h of [0,1,8])for(const work of [0,10,40])for(const weights of [{},{nh4:3}]){
 const s={skeletonC:c*C,nh4N:n4*N,nh3N:n3*N,organicN:N,water:W,electronSupplyMol:e,protonSupplyMol:h,workKJ:work,acidEqMol:-1};
 const before=JSON.stringify(s),r=step(s,{demandNH4:2,demandNH3:2,costKJPerMolN:10,weights}),t=r.state,a=r.extentMolNH4,b=r.extentMolNH3,q=a+b;
 assert.equal(JSON.stringify(s),before);for(const [k,v] of Object.entries(t))assert.ok(Number.isFinite(v)&&(k==='acidEqMol'||v>=0));
 near((s.skeletonC-t.skeletonC)/C,q);near((s.nh4N-t.nh4N)/N,a);near((s.nh3N-t.nh3N)/N,b);near((t.organicN-s.organicN)/N,q);
 const water=(t.water-s.water)/W,proton=s.protonSupplyMol-t.protonSupplyMol,electron=s.electronSupplyMol-t.electronSupplyMol;
 near(water,q);near(proton,a+2*b);near(electron,2*q);near(s.acidEqMol-t.acidEqMol,proton);near(s.workKJ-t.workKJ,10*q);
 near(6*q+4*a+3*b+proton,9*q+2*water);near(5*q,4*q+water);near(a+proton-electron,0);
 if(!c||!e||!h||!work)near(q,0);
 cases++;
}
const s={skeletonC:4*C,nh4N:4*N,nh3N:4*N,organicN:0,water:0,electronSupplyMol:2,protonSupplyMol:8,workKJ:40,acidEqMol:0};
for(const [weights,a,b] of [[{},.5,.5],[{nh4:3},.75,.25]]){const r=step(s,{demandNH4:2,demandNH3:2,costKJPerMolN:10,weights});near(r.extentMolNH4,a);near(r.extentMolNH3,b);cases++;}
const z=step(s,{costKJPerMolN:10});assert.deepEqual(z.state,s);cases++;
for(const opts of [{costKJPerMolN:0},{costKJPerMolN:10,demandNH4:-1},{costKJPerMolN:10,weights:{nh4:0}}]){assert.throws(()=>step(s,opts),RangeError);cases++;}
const elapsedMs=performance.now()-start;console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));assert.ok(elapsedMs<3000);
