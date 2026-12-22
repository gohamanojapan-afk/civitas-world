import {ecosystemStep} from '../../engine/src/models/dawn-lab-ecosystem.mjs';
const initial={grass:0,dryGrass:0,wood:0,leaf:0,litter:0,litterN:0,mineral:20,soil:1,animals:0,wasteN:0};
for(const n of [48,192]){
 const wet=i=>i%n>=5*n/12&&i%n<9*n/12?1:0;
 let mature={...initial};for(let i=0;i<300*n;i++)mature=ecosystemStep(mature,{moisture:wet(i)},1/n).state;
 for(const [h,k,drought] of [[.001,10,0],[.1,10,0],[1,10,0],[.1,50,0],[.1,100,0],[.1,200,0],[.1,10,5]]){
 let s={...mature,animals:h,mineral:mature.mineral-h};if(s.mineral<0){console.log(JSON.stringify({n,h,k,skip:true,mineral:mature.mineral}));continue;}
 let lo=Infinity,hi=0,rlo=1,rhi=0,err=0,pre=0,post=0;
 for(let i=0;i<1000*n;i++){const y=Math.floor(i/n),r=ecosystemStep(s,{moisture:y>=100&&y<100+drought?0:wet(i),animal:{selection:'quality',searchHalfSaturation:k}},1/n);s=r.state;err=Math.max(err,Math.abs(r.nResidual));if(i===100*n-1)pre=s.animals;if(i===(100+drought)*n-1)post=s.animals;if(y===999){lo=Math.min(lo,s.animals);hi=Math.max(hi,s.animals);rlo=Math.min(rlo,r.nutrition);rhi=Math.max(rhi,r.nutrition);}}
 console.log(JSON.stringify({n,h,k,drought,pre,post,end:s.animals,lo,hi,rlo,rhi,err}));
 }
}
