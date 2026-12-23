import assert from 'node:assert/strict';
import {distributedNetworkStep} from '../../engine/src/models/dawn-lab-distributed-network.mjs';
for(const n of [96,384,1536])for(const tau of [1/12,1/4]){
 let s=[20,14,8,4,0].map((base,i)=>({base,bands:[2,4,6,8,10].map(z=>({z:base+z,area:1})),sy:.2,lb:[{z:base+2,area:1,rise:2}],ground:0,lake:0,pending:i===1?1e6:0,k:0,sill:base+100,pet:0,downstream:i===4?null:i+1,recharge:0,riverResidence:tau}));
 let err=0,analytic=0,annual=[];
 for(let t=0;t<n;t++){const z=distributedNetworkStep(s,[],1/n,{bounded:true});s=z.state;err=Math.max(err,Math.abs(1e6-s.reduce((a,x)=>a+x.ground+x.lake+x.pending,0)));analytic=Math.max(analytic,Math.abs(s[1].pending-1e6*Math.exp(-(t+1)/n/tau)));assert.ok(err<.01&&analytic<.01&&s.every(x=>x.pending>=0&&x.lake>=0));if((t+1)%(n/4)===0)annual.push({time:(t+1)/n,pending:s[1].pending,lake:s[1].lake});}
 console.log(JSON.stringify({n,tau,err,analytic,annual}));
}
