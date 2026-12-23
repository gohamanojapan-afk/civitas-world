import assert from 'node:assert/strict';
import {hydroNetworkStep} from '../../engine/src/models/dawn-lab-hydro-network.mjs';
const specs=[['mountain',10,20,30,32,'east'],['east',5,8,14,12,'coast'],['coast',4,0,5,3,null],['west',5,2,8,null,null],['desert',3,0,5,null,null]];
for(const n of [192])for(const unconfined of [true])for(const alpha of [0,1,3]){
 let s=specs.map(([id,area,base,surface,sill,downstream])=>({id,area,base,surface,yield:.2,volume:0,soil:{surface:0,soil:0},lake:0,pending:0,bands:[{z:base+1,area:area*.25,rise:2}],sill,downstream,seep:.5,lakeK:200000,rain:0}));
 if(true){s[3].sill=8;s[3].downstream='desert';s[4].sill=5;s[4].downstream=null;}
 const edges=true?[{a:'mountain',b:'west',k:200000},{a:'west',b:'desert',k:200000},{a:'east',b:'coast',k:200000}]:[];
 let net=0,err=0,annual=[],spill=0,active=0,discharge=0;
 for(let i=0;i<60*n;i++){
 s[0].rain=i%n<n/3?1800*(i>=30*n&&i<35*n?alpha:1):0;
 const z=hydroNetworkStep(s,edges,1/n,{bidirectional:true,headSeepage:true,unconfined});s=z.state;discharge+=z.capDischarge[4];spill+=s[4].pending;active+=Number(s[4].pending>0);net+=z.rain-z.evap-z.outlet;
 const stock=s.reduce((a,x)=>a+(x.soil.surface+x.soil.soil)*x.area*1000+x.volume+x.lake+x.pending,0);
 err=Math.max(err,Math.abs(z.residual),Math.abs(net-stock));
 assert.ok(s.every(x=>x.volume<=(x.surface-x.base)*x.area*1e6*x.yield+1e-7));
 assert.ok(s.every(x=>[x.volume,x.lake,x.pending,x.soil.surface,x.soil.soil].every(v=>Number.isFinite(v)&&v>=0)));
 if(i%n===n-1){annual.push({year:(i+1)/n,lake:s.map(x=>x.lake),ground:s.map(x=>x.volume),spill,discharge,active:active/n});spill=active=discharge=0;}
 }assert.ok(err<.01);console.log(JSON.stringify({n,unconfined,alpha,err,annual}));
}
