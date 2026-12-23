import assert from 'node:assert/strict';
import {distributedLakeStep} from '../../engine/src/models/dawn-lab-distributed-lake.mjs';
const bands=[2,4,6,8,10].map(z=>({z,area:1})),lakeBands=[{z:2,area:1,rise:2}];
for(const n of [192,768])for(const pulse of [0,3e6,9e6]){
 let g=0,l=0,budget=0,err=0,annual=[],pos=0,neg=0;
 for(let i=0;i<45*n;i++){
 const rain=i%n<n/3?3e6/n*(i>=31*n&&i<36*n?0:1):0;
 const flood=i>=30*n&&i<31*n?pulse/n:0;
 const z=distributedLakeStep(bands,0,.2,lakeBands,g,l+flood,rain,4,1/n,5,500);
 g=z.ground;l=z.lake;budget+=rain+flood-z.evap-z.spill;err=Math.max(err,Math.abs(budget-g-l),Math.abs(z.residual));pos+=Math.max(0,z.exchange);neg+=Math.max(0,-z.exchange);
 assert.ok(g>=0&&g<=6e6&&l>=0&&err<.01);
 if(i%n===n-1){if([30,31,32,36,40,45].includes((i+1)/n))annual.push({year:(i+1)/n,ground:g,lake:l,head:z.head,wet:z.saturatedArea,pos,neg});pos=neg=0;}
 }console.log(JSON.stringify({n,pulse,err,annual}));
}
