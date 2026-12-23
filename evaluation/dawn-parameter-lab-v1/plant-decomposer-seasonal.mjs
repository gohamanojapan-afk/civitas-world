import assert from 'node:assert/strict';
import {plantDecomposerStep} from '../../engine/src/models/dawn-lab-plant-decomposer.mjs';
for(const n of [192,768])for(const uptake of [12,24])for(const dormancyRate of [0,4,12])for(const retention of [0,1/12,3/12]){
 let water=0;let s={shoot:0,root:20,seed:10,litter:0,mineral:19.45,microbialN:.1,dormantN:0},maxResidual=0,annual=[],production=0;
 const total=x=>.015*(x.shoot+x.root+x.seed+x.litter)+x.mineral+x.microbialN+x.dormantN;
 const initial=total(s);
 for(let i=0;i<130*n;i++){
  const dry=i>=100*n&&i<105*n;
  const moisture=!dry&&i%n>=n/4&&i%n<n/4+n/3?1:0;
  water=moisture?1:retention?water*Math.exp(-1/n/retention):0;
  const z=plantDecomposerStep(s,{growth:72,moisture,microbialMoisture:water,microbe:{dormancyRate,uptake}},1/n);s=z.state;production+=z.production;
  maxResidual=Math.max(maxResidual,Math.abs(z.nResidual),Math.abs(initial-total(s)));
  assert.ok(Object.values(s).every(v=>v>=-1e-10));
  if(i%n===n-1){annual.push({year:(i+1)/n,...s,production});production=0;}
 }
 assert.ok(maxResidual<1e-8);
 console.log(JSON.stringify({n,uptake,dormancyRate,retention,maxResidual,annual}));
}
