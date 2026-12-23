import assert from 'node:assert/strict';
import {synchronizedWaterStep} from '../../engine/src/models/dawn-lab-coupled-water.mjs';
for(const n of [192,768])for(const inner of [3072,6144])for(const basinCapacity of [5e6,20e6])for(const alpha of [0,1,3]){
 let s={land:{surface:0,soil:50,ground:100},river:{channel:0,basin:0},pending:0},net=150*10000,err=0,annual=[],inf=0;
 for(let i=0;i<30*n;i++){
 const upstream=i%n<n/4?100e6/n*(i>=10*n&&i<15*n?alpha:1):0;
 const z=synchronizedWaterStep(s,{maxStep:1/inner,area:10,basinArea:10,upstream,land:{rain:i%n<n/4?80:0,surfaceCapacity:50},river:{channelCapacity:8e6,basinCapacity}},1/n);s=z.state;
 net+=z.input-z.evaporation-z.outlet;inf+=z.infiltration;
 err=Math.max(err,Math.abs(z.residual),Math.abs(net-10000*(s.land.surface+s.land.soil+s.land.ground)-s.river.channel-s.river.basin-s.pending));
 assert.ok([...Object.values(s.land),...Object.values(s.river),s.pending].every(v=>v>=0));
 if(i%n===n-1){annual.push({year:(i+1)/n,...s,infiltration:inf});inf=0;}
 }
 assert.ok(err<.001);console.log(JSON.stringify({n,inner,basinCapacity,alpha,err,annual}));
}
