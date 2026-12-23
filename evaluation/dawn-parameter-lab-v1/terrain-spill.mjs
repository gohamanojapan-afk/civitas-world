import assert from 'node:assert/strict';
import {basinGeometry,terrainSpillStep,volumeAtLevel} from '../../engine/src/models/dawn-lab-terrain-spill.mjs';
const bands=[{z:0,area:1},{z:2,area:2},{z:5,area:3}];
assert.ok(volumeAtLevel(bands,5)===11e6);
for(const n of [192,768,3072])for(const alpha of [0,1,3]){
 let v=0,down=0,net=0,err=0,annual=[],q=0;
 for(let i=0;i<30*n;i++){
 const input=(i%n<n/4?16e6:0)/n*(i>=10*n&&i<15*n?alpha:1);
 v+=input;const g=basinGeometry(bands,v);
 const evap=Math.min(v,g.area*1e6*.5/n);v-=evap;
 const z=terrainSpillStep(bands,v,5,1/n);v=z.volume;down+=z.spill;q+=z.spill;
 net+=input-evap;err=Math.max(err,Math.abs(net-v-down));
 assert.ok(v>=0&&z.area<=6);
 if(i%n===n-1){annual.push({year:(i+1)/n,v,down,q,level:z.level,area:z.area});q=0;}
 }
 assert.ok(err<.001);console.log(JSON.stringify({n,alpha,err,annual}));
}
