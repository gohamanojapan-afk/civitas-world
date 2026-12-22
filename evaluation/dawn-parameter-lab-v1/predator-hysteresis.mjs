import {predatorStep} from '../../engine/src/models/dawn-lab-predator.mjs';
const initial={grass:0,dryGrass:0,wood:0,leaf:0,litter:0,litterN:0,mineral:19.9,soil:1,animals:.1,wasteN:0,reserve:0,predators:0,predatorReserve:0,carcassN:0};
for(const n of [48,192]){
 const forcing=i=>({moisture:i%n>=n/4&&i%n<n/4+n/6?1:0,animal:{selection:'quality',searchHalfSaturation:10,energy:{reserveDays:60}}});
 let mature=initial;for(let i=0;i<300*n;i++)mature=predatorStep(mature,forcing(i),1/n).state;
 mature={...mature,predators:.001,mineral:mature.mineral-.002};
 const grid=[10,12,14,16,18,20,22,24,26,28,30,35];
 for(const direction of ['up','down','independent']){
 let s={...mature};
 for(const interference of direction==='down'?[...grid].reverse():grid){
 if(direction==='independent')s={...mature};
 let h=0,p=0,lo=Infinity,hi=0,err=0;
 for(let i=0;i<1000*n;i++){const r=predatorStep(s,{...forcing(i),predator:{interference}},1/n);s=r.state;err=Math.max(err,Math.abs(r.nResidual));if(i>=800*n){h+=s.animals/(200*n);p+=s.predators/(200*n);lo=Math.min(lo,s.predators);hi=Math.max(hi,s.predators);}}
 console.log(JSON.stringify({n,direction,interference,h,p,ratio:hi/lo,err}));
 }
 }
}
