import assert from 'node:assert/strict';
import {refinedSoilWaterStep} from '../../engine/src/models/dawn-lab-soil-water.mjs';
for(const n of [192,768])for(const inner of [3072,6144])for(const surfaceCapacity of [10,100])for(const alpha of [0,1,3]){
 let s={surface:0,soil:50,ground:100},net=0,err=0,annual=[],runoff=0,peak=0;
 for(let i=0;i<130*n;i++){
  const rate=i%n<n/3?900*(i>=100*n&&i<105*n?alpha:1):0;
  const z=refinedSoilWaterStep(s,{rain:rate,surfaceCapacity,maxStep:1/inner},1/n);s=z.state;
  net+=z.input-z.evaporation-z.et-z.out-z.runoff;runoff+=z.runoff;peak=Math.max(peak,s.surface);
  err=Math.max(err,Math.abs(150+net-s.surface-s.soil-s.ground),Math.abs(z.residual));
  assert.ok(s.surface<=surfaceCapacity+1e-9&&Object.values(s).every(v=>v>=0));
  if(i%n===n-1){annual.push({year:(i+1)/n,...s,runoff,peak});runoff=peak=0;}
 }
 assert.ok(err<1e-7);
 console.log(JSON.stringify({n,inner,surfaceCapacity,alpha,err,annual}));
}
