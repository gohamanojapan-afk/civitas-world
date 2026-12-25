import assert from 'node:assert/strict';
import {coupledNitrogenAssimilationStep as step} from '../../engine/src/models/dawn-lab-coupled-nitrogen-assimilation.mjs';
const C=.012011,N=.014007,O=.0319988,W=.0180154,H=.002016,start=performance.now();
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<1e-10,'residual '+d);}
const base={fuelC:4*C,co2C:0,water:4*W,oxygen:O,nitrate:N,n2:2*N,electronSupplyMol:0,protonSupplyMol:0,workKJ:100,hydrogen:0,acidEqMol:0,skeletonC:20*C,nh4N:0,nh3N:0,organicN:0};
const opts={redox:{donorDemand:4*C,oxygen:0,nitrate:1,fixation:1,costKJPerMolN:10,costKJPerMolN2:20},assimilation:{demandNH4:3,demandNH3:3,costKJPerMolN:5}};
function check(s,opt){
 const before=structuredClone(s),r=step(s,opt),t=r.state,d=r.reaction.donor.extentMolC,{oxygen:o,nitrate:n,fixation:f}=r.reaction.acceptor.extents,a=r.incorporated.extentMolNH4,b=r.incorporated.extentMolNH3,q=a+b;
 assert.deepEqual(s,before);assert.ok(!Object.hasOwn(t,'ammoniacalN'));for(const [k,v] of Object.entries(t))assert.ok(Number.isFinite(v)&&(k==='acidEqMol'||v>=0));
 near((s.fuelC-t.fuelC)/C,d);near((t.co2C-s.co2C)/C,d);near((s.skeletonC-t.skeletonC)/C,5*q);
 near((s.oxygen-t.oxygen)/O,o);near((s.nitrate-t.nitrate)/N,n);near((s.n2-t.n2)/N,2*f);
 near((t.nh4N-s.nh4N)/N,n-a);near((t.nh3N-s.nh3N)/N,2*f-b);near((t.organicN-s.organicN)/N,q);near((t.hydrogen-s.hydrogen)/H,f);
 const water=(t.water-s.water)/W,e=t.electronSupplyMol-s.electronSupplyMol,h=t.protonSupplyMol-s.protonSupplyMol;
 near(water,2*o+3*n-d+q);near(e,4*d-4*o-8*n-8*f-2*q);near(h,4*d-4*o-10*n-8*f-a-2*b);
 near(2*d+6*q,2*water+4*(n-a)+3*(2*f-b)+9*q+2*f+h);
 near(d+2*o+3*n+5*q,2*d+water+4*q);
 near(h-e+2*n-a,0);near(t.acidEqMol-s.acidEqMol,h);
 near(s.workKJ-t.workKJ,10*n+20*f+5*q);cases++;return r;
}
for(const fuel of [0,2,4])for(const nitrate of [0,1])for(const n2 of [0,1])for(const skeleton of [0,5,20])for(const work of [0,15,100])for(const extra of [0,8,24])for(const oxygen of [0,1])check({...base,fuelC:fuel*C,nitrate:nitrate*N,n2:2*n2*N,skeletonC:skeleton*C,workKJ:work,electronSupplyMol:extra,protonSupplyMol:extra,oxygen:oxygen*O},{...opts,redox:{...opts.redox,oxygen}});
const full=check({...base,electronSupplyMol:24,protonSupplyMol:24},opts);near(full.state.organicN,3*N);
const zero=check({...base,fuelC:0,nitrate:0,n2:0},opts);near(zero.state.organicN,0);
assert.throws(()=>step({...base,ammoniacalN:0},opts),RangeError);cases++;
const elapsedMs=performance.now()-start;console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));assert.ok(elapsedMs<3000);
