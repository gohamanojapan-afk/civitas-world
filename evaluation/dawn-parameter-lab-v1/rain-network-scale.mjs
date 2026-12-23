import assert from 'node:assert/strict';
import {rainNetworkStep} from '../../engine/src/models/dawn-lab-rain-network.mjs';
for(const count of [25,100,457]){
 const width=Math.ceil(Math.sqrt(count)),n=96;
 let s=Array.from({length:count},(_,i)=>{const base=2*(Math.ceil(count/width)-Math.floor(i/width));return {base,bands:[2,4,6,8,10].map(z=>({z:base+z,area:1})),sy:.2,lb:[{z:base+2,area:1,rise:2}],ground:1e6,lake:0,pending:0,k:4,sill:base+5,pet:500,downstream:i+width<count?i+width:null,recharge:0,landArea:4,soil:{surface:0,soil:0},soilParams:{capacity:200,infiltration:1800,pet:300,drainage:12},soilMaxStep:1/1536,rain:0,riverResidence:1/12};});
 const edges=[];for(let i=0;i<count;i++){if(i%width!==width-1&&i+1<count)edges.push({i,j:i+1,k:200000});if(i+width<count)edges.push({i,j:i+width,k:200000});}
 const sum=xs=>xs.reduce((a,x)=>a+x.ground+x.lake+x.pending+(x.soil.surface+x.soil.soil)*x.landArea*1000,0);
 let budget=sum(s),err=0,rain=0,outlet=0,evap=0;const start=Date.now();
 for(let t=0;t<n;t++){for(let i=0;i<count;i++)s[i].rain=t<n/3?1800*(1-Math.floor(i/width)/Math.ceil(count/width)):0;const z=rainNetworkStep(s,edges,1/n);s=z.state;rain+=z.rain;outlet+=z.outlet;evap+=z.landEvap+z.et+z.evap;budget+=z.rain-z.outlet-z.landEvap-z.et-z.evap;err=Math.max(err,Math.abs(budget-sum(s)),Math.abs(z.residual));assert.ok(err<.1&&s.every(x=>x.ground>=0&&x.ground<=6e6&&x.lake>=0&&x.pending>=0&&x.soil.soil>=0&&x.soil.soil<=200));}
 console.log(JSON.stringify({count,edges:edges.length,n,ms:Date.now()-start,err,rain,outlet,evap,stock:sum(s)}));
}
