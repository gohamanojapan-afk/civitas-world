import assert from 'node:assert/strict';
import {distributedNetworkStep} from '../../engine/src/models/dawn-lab-distributed-network.mjs';
for(const n of [96,384])for(const k of [0,200000])for(const alpha of [0,1]){
 let s=[20,14,8,4,0].map((base,i)=>({base,bands:[2,4,6,8,10].map(z=>({z:base+z,area:1})),sy:.2,lb:[{z:base+2,area:1,rise:2}],ground:0,lake:0,pending:0,k:4,sill:base+5,pet:500,downstream:i===4?null:i+1,recharge:0}));
 const edges=[0,1,2,3].map(i=>({i,j:i+1,k}));let budget=0,err=0,annual=[];
 for(let t=0;t<20*n;t++){
 s[0].recharge=t%n<n/3?9e6*(t>=10*n&&t<15*n?alpha:1):0;
 const z=distributedNetworkStep(s,edges,1/n);s=z.state;budget+=z.recharge-z.evap-z.outlet;
 err=Math.max(err,Math.abs(budget-s.reduce((a,x)=>a+x.ground+x.lake+x.pending,0)));
 assert.ok(err<.01&&s.every(x=>x.ground>=0&&x.ground<=6e6&&x.lake>=0));
 if(t%n===n-1&&[10,15,20].includes((t+1)/n))annual.push({year:(t+1)/n,ground:s.map(x=>x.ground),lake:s.map(x=>x.lake)});
 }console.log(JSON.stringify({n,k,alpha,err,annual}));
}
