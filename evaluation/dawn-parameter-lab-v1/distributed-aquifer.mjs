import assert from 'node:assert/strict';
import {distributedAquiferStep} from '../../engine/src/models/dawn-lab-distributed-aquifer.mjs';
const bands=[2,4,6,8,10].map(z=>({z,area:1}));
for(const n of [192,768])for(const alpha of [0,1,3]){
 let g=0,l=0,err=0,budget=0,annual=[];
 for(let i=0;i<60*n;i++){
 const rain=i%n<n/3?3e6/n*(i>=30*n&&i<35*n?alpha:1):0;
 const z=distributedAquiferStep(bands,0,.2,g,rain,l,100000,1/n);
 g=z.ground;l=z.lake;const evap=Math.min(l,500000/n);l-=evap;budget+=rain-evap;
 err=Math.max(err,Math.abs(z.residual));assert.ok(g>=0&&g<=6e6&&l>=0&&Math.abs(budget-g-l)<.01);
 if(i%n===n-1&&[30,35,40,60].includes((i+1)/n))annual.push({year:(i+1)/n,ground:g,head:z.head,wet:z.saturatedArea,lake:l});
 }console.log(JSON.stringify({n,alpha,err,annual}));
}
