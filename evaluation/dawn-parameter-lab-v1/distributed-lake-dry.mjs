import assert from 'node:assert/strict';
import {distributedLakeStep} from '../../engine/src/models/dawn-lab-distributed-lake.mjs';
const bands=[2,4,6,8,10].map(z=>({z,area:1})),lb=[{z:2,area:1,rise:2}];
for(const n of [192,768])for(const [g0,l0] of [[0,0],[1e6,0],[0,1e6],[6e6,0]]){
 let g=g0,l=l0,budget=g+l,err=0,annual=[];
 for(let i=0;i<10*n;i++){
 const rain=i>=5*n&&i<6*n?3e6/n:0;
 const z=distributedLakeStep(bands,0,.2,lb,g,l,rain,4,1/n,5,500);
 g=z.ground;l=z.lake;budget+=rain-z.evap-z.spill;err=Math.max(err,Math.abs(budget-g-l));
 assert.ok(g>=0&&g<=6e6&&l>=0&&err<.01);
 if(i<5*n&&l0===0&&g0<=1e6)assert.ok(g===g0&&l===0&&z.exchange===0&&z.evap===0);
 if(i%n===n-1&&[1,5,6,10].includes((i+1)/n))annual.push({year:(i+1)/n,g,l});
 }assert.ok(g>0);console.log(JSON.stringify({n,g0,l0,err,annual}));
}
