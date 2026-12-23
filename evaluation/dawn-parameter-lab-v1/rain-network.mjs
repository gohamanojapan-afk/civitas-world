import assert from 'node:assert/strict';
import {rainNetworkStep} from '../../engine/src/models/dawn-lab-rain-network.mjs';
for(const n of [96,384])for(const capacity of [100,200])for(const alpha of [0,1]){
 let s=[20,14,8,4,0].map((base,i)=>({base,bands:[2,4,6,8,10].map(z=>({z:base+z,area:1})),sy:.2,lb:[{z:base+2,area:1,rise:2}],ground:0,lake:0,pending:0,k:4,sill:base+5,pet:500,downstream:i===4?null:i+1,recharge:0,landArea:4,soil:{surface:0,soil:0},soilParams:{capacity,infiltration:1800,pet:300,drainage:12},rain:0}));
 const edges=[0,1,2,3].map(i=>({i,j:i+1,k:200000}));let budget=0,err=0,annual=[],flux=[0,0,0,0,0,0];
 for(let t=0;t<20*n;t++){
 s[0].rain=t%n<n/3?1800*(t>=10*n&&t<15*n?alpha:1):0;
 const z=rainNetworkStep(s,edges,1/n);s=z.state;budget+=z.rain-z.landEvap-z.et-z.evap-z.outlet;
 err=Math.max(err,Math.abs(budget-s.reduce((a,x)=>a+x.ground+x.lake+x.pending+(x.soil.surface+x.soil.soil)*x.landArea*1000,0)),Math.abs(z.residual));
 assert.ok(err<.01&&s.every(x=>x.ground>=0&&x.ground<=6e6&&x.lake>=0&&x.soil.soil>=0&&x.soil.soil<=capacity));
 [z.rain,z.drain,z.runoff,z.et,z.landEvap+z.evap,z.outlet].forEach((v,i)=>flux[i]+=v);
 if(t%n===n-1){if([10,15,20].includes((t+1)/n))annual.push({year:(t+1)/n,ground:s.map(x=>x.ground),lake:s.map(x=>x.lake),flux});flux=[0,0,0,0,0,0];}
 }console.log(JSON.stringify({n,capacity,alpha,err,annual}));
}
