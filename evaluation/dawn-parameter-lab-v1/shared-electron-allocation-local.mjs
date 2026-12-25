import assert from 'node:assert/strict';
import {sharedElectronAllocation as allocate} from '../../engine/src/models/dawn-lab-shared-electron-allocation.mjs';
const O=.0319988,N=.014007,start=performance.now();
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<1e-10,`residual ${d}`);}
function check(s,weights={}){
 const before=structuredClone(s),z=allocate(s,{oxygen:1,nitrate:1,fixation:1,costKJPerMolN:10,costKJPerMolN2:20,weights});
 const stock={oxygen:s.oxygen,nitrate:s.nitrate,n2:s.n2,electron:s.electronSupplyMol,proton:s.protonSupplyMol,work:s.workKJ};
 const rows=Object.fromEntries(z.allocations.map(x=>[x.id,x]));
 for(const [k,v] of Object.entries(stock)){near(v,z.remaining[k]+z.allocations.reduce((sum,x)=>sum+x.used[k],0));near(z.residual[k],0);assert.ok(z.remaining[k]>=0);}
 for(const x of z.allocations){assert.ok(x.fraction>=0&&x.fraction<=1);assert.ok(Object.values(x.used).every(v=>v>=0));}
 for(const [id,bundle] of Object.entries({oxygen:{oxygen:O,electron:4,proton:4},nitrate:{nitrate:N,electron:8,proton:10,work:10},fixation:{n2:2*N,electron:8,proton:8,work:20}})){
 const x=rows[id];for(const k of Object.keys(stock))near(x.used[k],(bundle[k]??0)*x.fraction);
 if(x.fraction<1-1e-12)assert.ok(Object.keys(bundle).some(k=>z.remaining[k]<1e-10));
 }
 assert.deepEqual(s,before);cases++;return rows;
}
for(const o of [0,.5,2])for(const n of [0,.5,2])for(const f of [0,.5,2])for(const e of [0,6,30])for(const h of [0,7,40])for(const w of [0,5,40])
 check({oxygen:o*O,nitrate:n*N,n2:f*2*N,electronSupplyMol:e,protonSupplyMol:h,workKJ:w});
const s={oxygen:2*O,nitrate:2*N,n2:4*N,electronSupplyMol:10,protonSupplyMol:40,workKJ:40};
let r=check(s);for(const x of Object.values(r))near(x.fraction,.5);
r=check(s,{oxygen:2});near(r.oxygen.fraction,20/24);near(r.nitrate.fraction,10/24);near(r.fixation.fraction,10/24);
const z=allocate(s,{costKJPerMolN:10,costKJPerMolN2:20});assert.ok(z.allocations.every(x=>Object.values(x.used).every(v=>v===0)));cases++;
assert.throws(()=>allocate({...s,electronSupplyMol:-1},{costKJPerMolN:10,costKJPerMolN2:20}),RangeError);
assert.throws(()=>allocate(s,{costKJPerMolN:0,costKJPerMolN2:20}),RangeError);
const elapsedMs=performance.now()-start;console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));assert.ok(elapsedMs<3000);
