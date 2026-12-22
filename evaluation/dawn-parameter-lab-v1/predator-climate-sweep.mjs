import {predatorStep} from '../../engine/src/models/dawn-lab-predator.mjs';
const initial={grass:0,dryGrass:0,wood:0,leaf:0,litter:0,litterN:0,mineral:19.9,soil:1,animals:.1,wasteN:0,reserve:0,predators:0,predatorReserve:0,carcassN:0};
for(const months of [2,4,6]){
 const n=192, forcing=i=>({moisture:i%n>=n/4&&i%n<n/4+months*n/12?1:0,animal:{selection:'quality',searchHalfSaturation:10,energy:{reserveDays:60}}});
 let mature=initial;for(let i=0;i<300*n;i++)mature=predatorStep(mature,forcing(i),1/n).state;
 for(const interference of [0,5,10,20,30,50,100]){
 let s={...mature,predators:.001,mineral:mature.mineral-.002},min=Infinity,max=0,mean=0,prey=0,err=0,post=0,droughtMin=Infinity;
 for(let i=0;i<1000*n;i++){const p=forcing(i);if(i>=700*n&&i<705*n)p.moisture=0;const r=predatorStep(s,{...p,predator:{interference}},1/n);s=r.state;err=Math.max(err,Math.abs(r.nResidual));if(i>=500*n&&i<700*n){min=Math.min(min,s.predators);max=Math.max(max,s.predators);mean+=s.predators/(200*n);prey+=s.animals/(200*n);}if(i>=700*n&&i<705*n)droughtMin=Math.min(droughtMin,s.predators);if(i>=900*n)post+=s.predators/(100*n);}
 console.log(JSON.stringify({months,interference,min,max,mean,prey,droughtMin,post,err}));
 }
}
