import assert from 'node:assert/strict';
import {groundwaterStep} from '../../engine/src/models/dawn-lab-groundwater.mjs';
for(const n of [192,768])for(const k of [0,200000,1000000])for(const alpha of [0,1,3]){
 let s=[{id:'a',area:10,yield:.2,base:0,surface:30,volume:0,recharge:0},{id:'b',area:2,yield:.2,base:0,surface:3,volume:0,recharge:0}],net=0,err=0,annual=[],q=0;
 for(let i=0;i<60*n;i++){
 const recharge=2e6/n*(i>=30*n&&i<35*n?alpha:1);s[0].recharge=recharge;
 const z=groundwaterStep(s,[{a:'a',b:'b',k}],1/n);s=z.state;net+=recharge-z.springs.reduce((a,b)=>a+b,0);q+=z.springs[1];
 err=Math.max(err,Math.abs(net-s.reduce((a,b)=>a+b.volume,0)),Math.abs(z.residual));assert.ok(s.every(x=>x.volume>=0));
 if(i%n===n-1){annual.push({year:(i+1)/n,head:s.map(x=>x.base+x.volume/(x.area*1e6*x.yield)),spring:q});q=0;}
 }assert.ok(err<.001);console.log(JSON.stringify({n,k,alpha,err,annual}));
}
