import assert from 'node:assert/strict';
import {soilWaterStep} from '../../engine/src/models/dawn-lab-soil-water.mjs';
for(const n of [192,768])for(const capacity of [100,200])for(const alpha of [0,.3,1,3]){
 let s={surface:0,soil:capacity*.5,ground:100},initial=s.soil+s.ground,net=0,maxResidual=0,annual=[],rain=0,et=0,peak=0;
 for(let i=0;i<130*n;i++){
  const y=i/n,wet=i%n<n/3,rate=wet?900*(y>=100&&y<105?alpha:1):0;
  const z=soilWaterStep(s,{rain:rate,capacity},1/n);s=z.state;
  net+=z.input-z.evaporation-z.et-z.out;rain+=z.input;et+=z.et;peak=Math.max(peak,s.surface);
  maxResidual=Math.max(maxResidual,Math.abs(initial+net-s.surface-s.soil-s.ground),Math.abs(z.residual));
  assert.ok(Object.values(s).every(v=>v>=0));
  if(i%n===n-1){annual.push({year:(i+1)/n,...s,rain,et,peak});rain=et=peak=0;}
 }
 assert.ok(maxResidual<1e-7);
 console.log(JSON.stringify({n,capacity,alpha,maxResidual,annual}));
}
