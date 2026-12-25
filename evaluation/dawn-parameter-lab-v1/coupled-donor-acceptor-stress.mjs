import assert from 'node:assert/strict';
import {coupledDonorAcceptorStep as step} from '../../engine/src/models/dawn-lab-coupled-donor-acceptor.mjs';
const C=.012011,O=.0319988,N=.014007,W=.0180154,H=.002016,start=performance.now();
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<1e-8*Math.max(1,Math.abs(a),Math.abs(b)),`residual ${d}`);}
for(const scale of [1e-6,1e-3,1,1000])for(const weights of [{},{oxygen:4},{nitrate:4},{fixation:4}])for(const mode of ['all','noAcceptor','noFuel','noWater','noWork']){
 const initial={fuelC:scale*C*4,co2C:0,water:scale*W*8,oxygen:scale*O*2,nitrate:scale*N*2,n2:scale*N*4,electronSupplyMol:0,protonSupplyMol:0,workKJ:scale*30,ammoniacalN:0,hydrogen:0,acidEqMol:0};
 if(mode==='noAcceptor')initial.oxygen=initial.nitrate=initial.n2=0;
 if(mode==='noFuel')initial.fuelC=0;if(mode==='noWater')initial.water=0;if(mode==='noWork')initial.workKJ=0;
 let s={...initial},d=0,o=0,n=0,f=0;
 for(let i=0;i<100;i++){
 const r=step(s,{donorDemand:scale*C,oxygen:scale,nitrate:scale,fixation:scale,costKJPerMolN:10,costKJPerMolN2:20,weights});
 s=r.state;d+=r.donor.extentMolC;o+=r.acceptor.extents.oxygen;n+=r.acceptor.extents.nitrate;f+=r.acceptor.extents.fixation;
 for(const [k,v] of Object.entries(s))assert.ok(Number.isFinite(v)&&(k==='acidEqMol'||v>=0));
 cases++;
 }
 near(initial.fuelC-s.fuelC,d*C);near(s.co2C,d*C);near(initial.oxygen-s.oxygen,o*O);near(initial.nitrate-s.nitrate,n*N);near(initial.n2-s.n2,2*f*N);
 near(s.ammoniacalN,(n+2*f)*N);near(s.hydrogen,f*H);near(s.water-initial.water,(2*o+3*n-d)*W);
 near(s.electronSupplyMol,4*d-4*o-8*n-8*f);near(s.protonSupplyMol,4*d-4*o-10*n-8*f);near(s.acidEqMol,s.protonSupplyMol);near(initial.workKJ-s.workKJ,10*n+20*f);
 if(mode==='noAcceptor'){near(o+n+f,0);near(s.electronSupplyMol,4*d);}
 if(mode==='noFuel'||mode==='noWater')near(d+o+n+f,0);
 if(mode==='noWork')near(n+f,0);
}
const elapsedMs=performance.now()-start;console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));assert.ok(elapsedMs<3000);
