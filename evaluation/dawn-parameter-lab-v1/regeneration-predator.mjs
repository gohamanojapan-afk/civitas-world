import {regenerationPredatorStep} from '../../engine/src/models/dawn-lab-regeneration-predator.mjs';
const initial={shoot:0,root:20,seed:10,litter:0,mineral:19.55,dryGrass:0,animals:0,reserve:0,wasteN:0,predators:0,predatorReserve:0,carcassN:0};
for(const n of [192,768]){
const forcing=i=>({growth:72,moisture:i%n>=n/4&&i%n<n/4+n/6?1:0,animal:{selection:'quality',searchHalfSaturation:10,energy:{reserveDays:60}}});
let s=initial;for(let i=0;i<200*n;i++)s=regenerationPredatorStep(s,forcing(i),1/n).state;
s={...s,animals:.1,mineral:s.mineral-.1};for(let i=0;i<300*n;i++)s=regenerationPredatorStep(s,forcing(i),1/n).state;
for(const alpha of [0,10,30,50])for(const density of [.001,.1]){
let x={...s,predators:density,mineral:s.mineral-2*density},h=0,p=0,lo=Infinity,hi=0,err=0;
for(let i=0;i<500*n;i++){const r=regenerationPredatorStep(x,{...forcing(i),predator:{interference:alpha}},1/n);x=r.state;err=Math.max(err,Math.abs(r.nResidual));if(i>=300*n){h+=x.animals/(200*n);p+=x.predators/(200*n);lo=Math.min(lo,x.predators);hi=Math.max(hi,x.predators);}}
console.log(JSON.stringify({n,alpha,density,h,p,lo,hi,err}));}}
