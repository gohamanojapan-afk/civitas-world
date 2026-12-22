import {ecosystemStep} from '../../engine/src/models/dawn-lab-ecosystem.mjs';
const initial={grass:0,dryGrass:0,wood:0,leaf:0,litter:0,litterN:0,mineral:20,soil:1,animals:0,wasteN:0,reserve:0};
for(const n of [48,192,768])for(const months of [2,4,6]){
 const wet=i=>i%n>=n/4&&i%n<n/4+months*n/12?1:0;
 let mature=initial;for(let i=0;i<300*n;i++)mature=ecosystemStep(mature,{moisture:wet(i)},1/n).state;
 function rate(k,days,m){let s={...mature,animals:1e-9,mineral:mature.mineral-1e-9};let log=0,err=0;for(let i=0;i<20*n;i++){const r=ecosystemStep(s,{moisture:wet(i),animal:{selection:'quality',searchHalfSaturation:k,energy:{reserveDays:days,maintenanceFraction:m}}},1/n);s=r.state;err=Math.max(err,Math.abs(r.nResidual),Math.abs(r.energy.energyResidual));if(i===19*n-1)log=Math.log(s.animals);}return {rate:Math.log(s.animals)-log,err};}
 for(const [days,m] of [[0,.7],[60,.7],[120,.7],[60,.6],[60,.8]]){
 let lo=0,hi=400;const a=rate(lo,days,m),b=rate(hi,days,m);if(a.rate<=0||b.rate>=0){console.log(JSON.stringify({n,months,days,m,a,b,bound:null}));continue;}
 for(let j=0;j<14;j++){const mid=(lo+hi)/2;if(rate(mid,days,m).rate>0)lo=mid;else hi=mid;}
 console.log(JSON.stringify({n,months,days,m,bound:(lo+hi)/2,a:a.rate,b:b.rate}));
 }
}
