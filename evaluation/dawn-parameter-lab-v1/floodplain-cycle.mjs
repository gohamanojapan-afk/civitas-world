import assert from 'node:assert/strict';
import {floodplainStep} from '../../engine/src/models/dawn-lab-floodplain.mjs';
for(const n of [768,3072])for(const basinCapacity of [5e6,20e6])for(const alpha of [0,1,3]){
 let s={channel:0,basin:0},net=0,err=0,annual=[],flood=0,spill=0,infiltration=0,peak=0,wetDays=0;
 for(let i=0;i<30*n;i++){
 const input=i%n<n/4?100e6/n*(i>=10*n&&i<15*n?alpha:1):0;
 const z=floodplainStep(s,{input,channelCapacity:8e6,basinCapacity,area:10},1/n);s=z.state;
 net+=input-z.spill-z.evaporation-z.infiltration-z.discharge;err=Math.max(err,Math.abs(net-s.channel-s.basin),Math.abs(z.residual));
 flood+=z.flood;spill+=z.spill;infiltration+=z.infiltration;peak=Math.max(peak,s.basin);wetDays+=s.basin>1?365/n:0;
 assert.ok(s.channel>=0&&s.basin>=0&&s.basin<=basinCapacity);
 if(i%n===n-1){annual.push({year:(i+1)/n,...s,flood,spill,infiltration,peak,wetDays});flood=spill=infiltration=peak=wetDays=0;}
 }
 assert.ok(err<.001);console.log(JSON.stringify({n,basinCapacity,alpha,err,annual}));
}
