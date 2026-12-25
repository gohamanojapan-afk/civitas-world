import assert from 'node:assert/strict';
import {coupledDonorAcceptorStep as step} from '../../engine/src/models/dawn-lab-coupled-donor-acceptor.mjs';
const C=.012011,O=.0319988,N=.014007,W=.0180154,H=.002016,start=performance.now();
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<1e-10,`residual ${d}`);}
function check(s,options){
 const before=structuredClone(s),r=step(s,options),t=r.state,d=r.donor.extentMolC,{oxygen:o,nitrate:n,fixation:f}=r.acceptor.extents;
 assert.deepEqual(s,before);
 for(const [k,v] of Object.entries(t))assert.ok(Number.isFinite(v)&&(k==='acidEqMol'||v>=0));
 near(s.fuelC-t.fuelC,d*C);near(t.co2C-s.co2C,d*C);
 near(s.oxygen-t.oxygen,o*O);near(s.nitrate-t.nitrate,n*N);near(s.n2-t.n2,2*f*N);
 near(t.ammoniacalN-s.ammoniacalN,(n+2*f)*N);near(t.hydrogen-s.hydrogen,f*H);
 const water=(t.water-s.water)/W,e=t.electronSupplyMol-s.electronSupplyMol,h=t.protonSupplyMol-s.protonSupplyMol;
 near(water,2*o+3*n-d);near(e,4*d-4*o-8*n-8*f);near(h,4*d-4*o-10*n-8*f);
 near(2*d,2*water+4*n+6*f+2*f+h);near(d+2*o+3*n,2*d+water);
 near(h-e+2*n,0);near(t.acidEqMol-s.acidEqMol,h);
 near(s.workKJ-t.workKJ,n*options.costKJPerMolN+f*options.costKJPerMolN2);
 assert.ok(r.donor.waterUsed<=s.water+1e-10);cases++;return r;
}
const opts={donorDemand:C,oxygen:1,nitrate:1,fixation:1,costKJPerMolN:10,costKJPerMolN2:20};
const base={fuelC:2*C,co2C:.1,water:2*W,oxygen:2*O,nitrate:2*N,n2:4*N,electronSupplyMol:0,protonSupplyMol:0,workKJ:40,ammoniacalN:.1,hydrogen:.01,acidEqMol:-2};
for(const fuel of [0,.5,2])for(const water of [0,.5,2])for(const oxygen of [0,.5,2])for(const nitrate of [0,.5,2])for(const n2 of [0,.5,2])for(const work of [0,5,40])check({...base,fuelC:fuel*C,water:water*W,oxygen:oxygen*O,nitrate:nitrate*N,n2:n2*2*N,workKJ:work},opts);
const paired=check(base,{...opts,nitrate:0,fixation:0});near(paired.donor.extentMolC,1);near(paired.acceptor.extents.oxygen,1);near(paired.state.water-base.water,W);near(paired.state.electronSupplyMol,0);near(paired.state.protonSupplyMol,0);
const noAcceptor=check(base,{...opts,oxygen:0,nitrate:0,fixation:0});near(noAcceptor.state.electronSupplyMol,4);
const zero=check(base,{...opts,donorDemand:0});assert.deepEqual(zero.state,base);
const elapsedMs=performance.now()-start;console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));assert.ok(elapsedMs<3000);
