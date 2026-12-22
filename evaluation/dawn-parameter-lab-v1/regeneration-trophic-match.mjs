import {regenerationStep} from '../../engine/src/models/dawn-lab-regeneration.mjs';
import {ediblePlantStep} from '../../engine/src/models/dawn-lab-edible-plants.mjs';
import {regenerationEcosystemStep} from '../../engine/src/models/dawn-lab-regeneration-ecosystem.mjs';
const initial={shoot:0,root:20,seed:10,litter:0,mineral:19.55,dryGrass:0,animals:0,reserve:0,wasteN:0};
const oldInitial={grass:0,wood:0,leaf:0,dryGrass:0,litter:0,litterN:0,mineral:20,soil:1};
function moisture(i,n){return i%n>=n/4&&i%n<n/4+n/6?1:0;}
function plantRun(n,growth){let s=initial,prod=0;for(let i=0;i<200*n;i++){const m=moisture(i,n),r=regenerationStep(s,{growth,moisture:m},1/n);const dead=s.shoot*(-Math.expm1(-6*(1-m)/n));const dry=(s.dryGrass+dead)*Math.exp(-1.5/n);if(i>=190*n)prod+=(r.state.shoot-s.shoot+dead-r.sprout-r.mobilized)/10;s={...s,...r.state,dryGrass:Math.min(r.state.litter,dry)};}return {s,prod};}
for(const n of [192,768]){let old=oldInitial,target=0;for(let i=0;i<200*n;i++){const r=ediblePlantStep(old,{woodCapacity:0,moisture:moisture(i,n)},1/n);old=r.state;if(i>=190*n)target+=r.growth[0]/10;}
let best=null;for(const growth of [24,30,36,42,48,60,72]){const r=plantRun(n,growth);if(!best||Math.abs(r.prod-target)<Math.abs(best.prod-target))best={...r,growth};console.log(JSON.stringify({n,growth,shoot:r.prod,target}));}
for(const density of [.001,.1,1]){let s={...best.s,animals:density,mineral:best.s.mineral-density},h=0,prod=0,err=0;for(let i=0;i<300*n;i++){const r=regenerationEcosystemStep(s,{growth:best.growth,moisture:moisture(i,n),animal:{selection:'quality',searchHalfSaturation:10,energy:{reserveDays:60}}},1/n);s=r.state;err=Math.max(err,Math.abs(r.nResidual));if(i>=200*n){h+=s.animals/(100*n);prod+=r.production/100;}}console.log(JSON.stringify({n,density,growth:best.growth,h,prod,err}));}}
