import assert from 'node:assert/strict';
import {sharedAcceptorChemistryStep as step} from '../../engine/src/models/dawn-lab-shared-acceptor-chemistry.mjs';
const O=.0319988,N=.014007,W=.0180154,H=.002016,start=performance.now();
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<1e-10,`residual ${d}`);}
function check(s,options){
 const before=structuredClone(s),r=step(s,options),t=r.state,{oxygen:o,nitrate:n,fixation:f}=r.extents;
 assert.deepEqual(s,before);
 for(const [k,v] of Object.entries(t))assert.ok(Number.isFinite(v)&&(k==='acidEqMol'||v>=0));
 near(s.oxygen-t.oxygen,o*O);near(s.nitrate-t.nitrate,n*N);near(s.n2-t.n2,2*f*N);
 near(t.ammoniacalN-s.ammoniacalN,(n+2*f)*N);near(t.water-s.water,(2*o+3*n)*W);near(t.hydrogen-s.hydrogen,f*H);
 near(s.electronSupplyMol-t.electronSupplyMol,4*o+8*n+8*f);
 near(s.protonSupplyMol-t.protonSupplyMol,4*o+10*n+8*f);
 near(s.acidEqMol-t.acidEqMol,4*o+10*n+8*f);
 near(s.workKJ-t.workKJ,n*options.costKJPerMolN+f*options.costKJPerMolN2);
 near((s.nitrate+s.n2+s.ammoniacalN)-(t.nitrate+t.n2+t.ammoniacalN),0);
 // Element and charge balance in mol, with NH4+ and NH3 boundaries distinct.
 const e=s.electronSupplyMol-t.electronSupplyMol,h=s.protonSupplyMol-t.protonSupplyMol,water=(t.water-s.water)/W,h2=(t.hydrogen-s.hydrogen)/H;
 near(2*o+3*n,water);near(h,2*water+4*n+6*f+2*h2);near(h-e-n,n);
 for(const [id,u] of Object.entries(r.actual)){const reserved=r.reservation.allocations.find(x=>x.id===id).used;for(const [k,v] of Object.entries(u))assert.ok(v<=reserved[k]+1e-10);}
 cases++;return r;
}
const options={oxygen:1,nitrate:1,fixation:1,costKJPerMolN:10,costKJPerMolN2:20};
for(const o of [0,.5,2])for(const n of [0,.5,2])for(const f of [0,.5,2])for(const e of [0,6,30])for(const h of [0,7,40])for(const w of [0,5,40])check({oxygen:o*O,nitrate:n*N,n2:f*2*N,electronSupplyMol:e,protonSupplyMol:h,workKJ:w,water:.2,ammoniacalN:.1,hydrogen:.01,acidEqMol:-2},options);
const s={oxygen:2*O,nitrate:2*N,n2:4*N,electronSupplyMol:30,protonSupplyMol:40,workKJ:40,water:.2,ammoniacalN:.1,hydrogen:.01,acidEqMol:0};
const full=check(s,options);for(const v of Object.values(full.extents))near(v,1);
const zero=check(s,{...options,oxygen:0,nitrate:0,fixation:0});assert.deepEqual(zero.state,s);
check({...s,electronSupplyMol:10},{...options,weights:{oxygen:2}});
const elapsedMs=performance.now()-start;console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));assert.ok(elapsedMs<3000);
