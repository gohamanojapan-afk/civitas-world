import assert from 'node:assert/strict';
import {hydroNetworkStep} from '../../engine/src/models/dawn-lab-hydro-network.mjs';
for(const n of [192,768])for(const smooth of [false,true])for(const alpha of [0,1,3]){
 let s=[{id:'a',area:10,yield:.2,base:0,surface:30,volume:0,soil:{surface:0,soil:0},lake:0,pending:0,bands:[{z:30,area:1}],sill:31,downstream:'b',seep:.5,lakeK:200000},{id:'b',area:2,yield:.2,base:0,surface:6,volume:0,soil:{surface:0,soil:0},lake:0,pending:0,bands:[{z:3,area:.5},{z:4,area:.5}],sill:5,downstream:null,seep:.5,lakeK:200000}],net=0,err=0,annual=[],pos=0,neg=0,routed=0,discharge=0;
 if(smooth)for(const x of s)x.bands=x.bands.map(b=>({...b,rise:1}));
 for(let i=0;i<60*n;i++){
 s[0].rain=i%n<n/3?1800*(i>=30*n&&i<35*n?alpha:1):0;s[1].rain=0;
 const z=hydroNetworkStep(s,[{a:'a',b:'b',k:200000}],1/n,{bidirectional:true});s=z.state;net+=z.rain-z.evap-z.outlet;routed+=s[1].pending;
 discharge+=z.capDischarge[1];for(const q of [z.exchange[1]]){pos+=Math.max(0,q);neg+=Math.max(0,-q);}
 err=Math.max(err,Math.abs(z.residual),Math.abs(net-s.reduce((a,x)=>a+(x.soil.surface+x.soil.soil)*x.area*1000+x.volume+x.lake+x.pending,0)));
 assert.ok(s.every(x=>[x.volume,x.lake,x.pending,x.soil.surface,x.soil.soil].every(v=>v>=0)));
 if(i%n===n-1){annual.push({year:(i+1)/n,lake:s[1].lake,ground:s.map(x=>x.volume),pos,neg,routed,discharge});pos=neg=routed=discharge=0;}
 }assert.ok(err<.01);console.log(JSON.stringify({n,smooth,alpha,err,annual}));
}
