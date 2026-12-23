import assert from 'node:assert/strict';
import {distributedLakeStep} from '../../engine/src/models/dawn-lab-distributed-lake.mjs';
const bands=[2,4,6,8,10].map(z=>({z,area:1})),lb=[{z:2,area:1,rise:2}];
for(const n of [192,768])for(const pulse of [0,3e6,9e6]){
 let g=4358837.898330984,l=1998757.3307533714+pulse,initial=g+l,loss=0,neg=0,pos=0,err=0,annual=[];
 for(let i=0;i<5*n;i++){
 const z=distributedLakeStep(bands,0,.2,lb,g,l,0,4,1/n,5,500);
 g=z.ground;l=z.lake;loss+=z.evap+z.spill;neg+=Math.max(0,-z.exchange);pos+=Math.max(0,z.exchange);err=Math.max(err,Math.abs(initial-loss-g-l));
 assert.ok(g>=0&&g<=6e6&&l>=0&&err<.01);
 if(i===0||i===n/4-1||i%n===n-1)annual.push({year:(i+1)/n,g,l,neg,pos});
 }assert.ok(pulse===0||neg>0);console.log(JSON.stringify({n,pulse,err,annual}));
}
