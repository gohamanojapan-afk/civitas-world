import assert from 'node:assert/strict';
import {lakeAquiferExchange} from '../../engine/src/models/dawn-lab-lake-aquifer.mjs';
const bands=[{z:3,area:.5},{z:4,area:.5}];
for(const n of [48,192,768])for(const k of [0,200000,10000000])for(const initial of ['lake','ground']){
 let l=initial==='lake'?3e6:0,g=3e6-l,err=0,annual=[],positive=0,negative=0;
 for(let i=0;i<10*n;i++){
 const input=i>=2*n&&i<4*n?500000/n:0;
 const evap=i>=5*n&&i<7*n?Math.min(l,500000/n):0;
 l+=input-evap;
 const z=lakeAquiferExchange(bands,l,g,0,400000,k,1/n);
 assert.ok(z.lake>=0&&z.ground>=0&&Math.abs(z.lake-z.equilibriumLake)<=Math.abs(l-z.equilibriumLake)+1e-8);
 err=Math.max(err,Math.abs(z.residual));l=z.lake;g=z.ground;positive+=Math.max(0,z.flux);negative+=Math.max(0,-z.flux);
 if(i%n===n-1)annual.push({year:(i+1)/n,lake:l,ground:g});
 }assert.ok(err<1e-8);console.log(JSON.stringify({n,k,initial,err,positive,negative,annual}));
}
