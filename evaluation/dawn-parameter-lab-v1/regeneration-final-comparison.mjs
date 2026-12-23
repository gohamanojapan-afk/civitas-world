import {predatorStep} from '../../engine/src/models/dawn-lab-predator.mjs';
import {regenerationPredatorStep} from '../../engine/src/models/dawn-lab-regeneration-predator.mjs';
const n=192,dt=1/n;
for(const kind of ['old','new'])for(const months of [2,4,6]){
const step=kind==='old'?predatorStep:regenerationPredatorStep;
const forcing=(i,alpha,dry=false)=>({...(kind==='old'?{woodCapacity:0}:{growth:72}),moisture:!dry&&i%n>=n/4&&i%n<n/4+months*n/12?1:0,animal:{selection:'quality',searchHalfSaturation:10,energy:{reserveDays:60}},predator:{interference:alpha}});
let s={...(kind==='old'?{grass:0,wood:0,leaf:0,dryGrass:0,litter:0,litterN:0,mineral:20,soil:1}:{shoot:0,root:20,seed:10,litter:0,mineral:19.55,dryGrass:0}),animals:0,reserve:0,wasteN:0,predators:0,predatorReserve:0,carcassN:0};
for(let i=0;i<200*n;i++)s=step(s,forcing(i,0),dt).state;
s={...s,animals:.1,mineral:s.mineral-.1};for(let i=0;i<300*n;i++)s=step(s,forcing(i,0),dt).state;
s={...s,predators:.001,mineral:s.mineral-.002};
function run(x,alpha,years,drought=false){let h=0,p=0,lo=Infinity,hi=0,err=0,min=Infinity;for(let i=0;i<years*n;i++){const r=step(x,forcing(i,alpha,drought&&i<5*n),dt);x=r.state;err=Math.max(err,Math.abs(r.nResidual));min=Math.min(min,x.predators);if(i>=(years-100)*n){h+=x.animals/(100*n);p+=x.predators/(100*n);lo=Math.min(lo,x.predators);hi=Math.max(hi,x.predators);}}return {x,h,p,lo,hi,min,err};}
for(const alpha of [0,10,30,50,30,10,0]){const r=run(s,alpha,500);s=r.x;console.log(JSON.stringify({kind,months,alpha,h:r.h,p:r.p,ratio:r.hi/r.lo,err:r.err}));}
const mature=run(s,30,500).x;for(const drought of [false,true]){const r=run(mature,30,200,drought);console.log(JSON.stringify({kind,months,drought,h:r.h,p:r.p,min:r.min,err:r.err}));}
}
