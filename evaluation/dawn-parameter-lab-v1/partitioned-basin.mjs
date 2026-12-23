import assert from 'node:assert/strict';
import {partitionedBasinStep} from '../../engine/src/models/dawn-lab-partitioned-basin.mjs';
for(const n of [768,3072])for(const closed of [true,false])for(const alpha of [0,1,3]){
 let s={land:{surface:0,soil:50,ground:100},lake:0,pending:0},net=150*10000,err=0,annual=[],out=0,peak=0;
 for(let i=0;i<40*n;i++){
 const upstream=i%n<n/4?8e6/n*(i>=20*n&&i<25*n?alpha:1):0;
 const z=partitionedBasinStep(s,{area:10,basinArea:6,referenceVolume:2e6,closed,upstream,rain:i%n<n/4?80:0},1/n);s=z.state;
 net+=z.input-z.evaporation-z.outlet;out+=z.outlet;peak=Math.max(peak,z.wetArea);
 err=Math.max(err,Math.abs(z.residual),Math.abs(net-10000*(s.land.surface+s.land.soil+s.land.ground)-s.lake-s.pending));
 assert.ok(z.wetArea+z.landArea===10&&(!closed||z.outlet===0)&&[...Object.values(s.land),s.lake,s.pending].every(v=>v>=0));
 if(i%n===n-1){annual.push({year:(i+1)/n,...s,out,peak});out=peak=0;}
 }
 assert.ok(err<.001);console.log(JSON.stringify({n,closed,alpha,err,annual}));
}
