import {ecosystemStep} from '../../engine/src/models/dawn-lab-ecosystem.mjs';
const initial={grass:0,dryGrass:0,wood:0,leaf:0,litter:0,litterN:0,mineral:20,soil:1,animals:0,wasteN:0};
for(const n of [48,192]){
 const forcing=i=>({moisture:i%n>=5*n/12&&i%n<9*n/12?1:0});
 let mature={...initial};
 for(let i=0;i<300*n;i++)mature=ecosystemStep(mature,forcing(i),1/n).state;
 for(const animal of [{selection:'proportional'},{selection:'quality'},{selection:'quality',searchHalfSaturation:10},{selection:'quality',searchHalfSaturation:50}]){
 let s={...mature,animals:.000001,mineral:mature.mineral-.000001},nutrition=0,min=1,max=0,err=0;
 for(let i=0;i<1000*n;i++){
 const r=ecosystemStep(s,{...forcing(i),animal},1/n);s=r.state;err=Math.max(err,Math.abs(r.nResidual));
 if(i<n){nutrition+=r.nutrition/n;min=Math.min(min,r.nutrition);max=Math.max(max,r.nutrition);}
 if([n,100*n,1000*n].includes(i+1))console.log(JSON.stringify({n,animal,year:(i+1)/n,animals:s.animals,nutrition,min,max,err}));
 }
 }
}
