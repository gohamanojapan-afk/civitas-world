import assert from 'node:assert/strict';
import {ureaSynthesisChemistryStep as synth} from '../../engine/src/models/dawn-lab-urea-synthesis.mjs';
import {ureaHydrolysisChemistryStep as hydro} from '../../engine/src/models/dawn-lab-urea.mjs';
import {waterTransferStep} from '../../engine/src/models/dawn-lab-water-compartments.mjs';
const start=performance.now(),N=.014007,C=.012011,W=.0180154;
let cases=0,maxResidual=0;
function near(a,b){const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<1e-10);}
function totals(s){const u=s.ureaN/(2*N),a=s.ammoniacalN/N,c=s.inorganicC/C,w=(s.water+(s.retainedBodyWater??0))/W;return [u+c,2*u+a,4*u+3*a+2*w,u+2*c+w];}
for(const n of [0,.5,2])for(const c of [0,.5,2])for(const work of [0,5,20])for(const d of [0,.5,3])for(const urine of [0,.5,1]){
 const s={ammoniacalN:2*n*N,inorganicC:c*C,ureaN:0,water:.2*W,workKJ:work,reactedWater:0,retainedBodyWater:0};
 const before=structuredClone(s),z=synth(s,{demand:2*d*N,costKJPerMol:10}),q=Math.min(n,c,work/10,d);
 assert.deepEqual(s,before);near(z.extentMol,q);near(z.workUsed,10*q);near(z.state.workKJ+z.workUsed,work);near(z.waterProduced,q*W);
 totals(s).forEach((v,i)=>near(v,totals(z.state)[i]));
 const transfer=waterTransferStep({body:z.state.water,urine:0},[{from:'body',to:'urine',rate:urine}],1);
 const moved={...z.state,water:transfer.state.urine,retainedBodyWater:transfer.state.body};
 const y=hydro(moved,{dt:1,rate:100});
 totals(s).forEach((v,i)=>near(v,totals(y.state)[i]));
 near(y.state.workKJ,z.state.workKJ);
 assert.ok(Object.values(y.state).every(v=>Number.isFinite(v)&&v>=0));
 cases++;
}
const elapsedMs=performance.now()-start;console.log(JSON.stringify({cases,maxResidual,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));assert.ok(elapsedMs<3000);
