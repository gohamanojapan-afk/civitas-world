import {ecosystemStep} from '../../engine/src/models/dawn-lab-ecosystem.mjs';
const initial={grass:0,dryGrass:0,wood:0,leaf:0,litter:0,litterN:0,mineral:20,soil:1,animals:0,wasteN:0,reserve:0};
for(const n of [48,192]){
 const wet=i=>i%n>=5*n/12&&i%n<9*n/12?1:0;
 let mature=initial;for(let i=0;i<300*n;i++)mature=ecosystemStep(mature,{moisture:wet(i)},1/n).state;
 for(const days of [0,30,60,120]){
 let s={...mature,animals:.1,mineral:mature.mineral-.1},lo=Infinity,hi=0,maxReserve=0,err=0,ne=0,pre=0,post=0;
 for(let i=0;i<300*n;i++){const y=Math.floor(i/n),r=ecosystemStep(s,{moisture:y>=100&&y<105?0:wet(i),animal:{selection:'quality',searchHalfSaturation:10,energy:{reserveDays:days}}},1/n);s=r.state;err=Math.max(err,Math.abs(r.energy.energyResidual));ne=Math.max(ne,Math.abs(r.nResidual));if(i===100*n-1)pre=s.animals;if(i===105*n-1)post=s.animals;if(y===299){lo=Math.min(lo,s.animals);hi=Math.max(hi,s.animals);maxReserve=Math.max(maxReserve,s.reserve);}}
 console.log(JSON.stringify({n,days,pre,post,end:s.animals,lo,hi,maxReserve,err,ne}));
 }
}
