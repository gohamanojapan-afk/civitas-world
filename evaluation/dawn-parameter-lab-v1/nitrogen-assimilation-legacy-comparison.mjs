import assert from 'node:assert/strict';
import {rootCarbonStep} from '../../engine/src/models/dawn-lab-root-carbon.mjs';
import {coupledNitrogenAssimilationStep as step} from '../../engine/src/models/dawn-lab-coupled-nitrogen-assimilation.mjs';
const N=.014007,C=.012011,W=.0180154,start=performance.now();
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<1e-10,'residual '+d);}
for(const n of [0,.5,1])for(const e of [0,10,20])for(const work of [0,10,20])for(const skeleton of [0,5]){
 const initial=n*N;
 const legacy=rootCarbonStep({plant:0,reserve:0,atmosphericC:1,labileC:0,ammonium:0,nitrate:initial,phosphate:1},{dt:1,assimilation:1,maintenanceRate:0,nitratePreference:1});
 near(legacy.nitrateUsed,initial);near(legacy.state.plant*.025,initial);
 const s={fuelC:0,co2C:0,water:W,oxygen:0,nitrate:initial,n2:0,electronSupplyMol:e,protonSupplyMol:20,workKJ:work,hydrogen:0,acidEqMol:0,skeletonC:skeleton*C,nh4N:0,nh3N:0,organicN:0};
 const r=step(s,{redox:{nitrate:1,costKJPerMolN:10,costKJPerMolN2:20},assimilation:{demandNH4:1,costKJPerMolN:5}}),t=r.state;
 const total=t.nitrate+t.nh4N+t.nh3N+t.organicN;near(total,initial);
 assert.ok(!Object.hasOwn(t,'ammoniacalN'));assert.ok(t.organicN<=initial+1e-10);
 if(!e||!work||!skeleton)near(t.organicN,0);
 if(e===20&&work===20&&skeleton===5)near(t.organicN,initial);
 // Negative control: adding legacy biomass credit to the new ledger duplicates N.
 if(initial>0)assert.ok(Math.abs(total+legacy.state.plant*.025-initial)>1e-10);
 cases++;
}
const elapsedMs=performance.now()-start;console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));assert.ok(elapsedMs<3000);
