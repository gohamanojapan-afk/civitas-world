import {ecosystemStep} from '../../engine/src/models/dawn-lab-ecosystem.mjs';
for(const n of [48,192])for(const h of [0,.001,.01,.1,1,10]){
 let s={grass:0,dryGrass:0,wood:0,leaf:0,litter:0,litterN:0,mineral:20-h,soil:1,animals:h,wasteN:0},err=0,min=Infinity,max=0;
 const total=x=>.015*(x.grass+x.dryGrass)+.003*x.wood+.02*x.leaf+x.litterN+x.mineral+x.animals+x.wasteN;
 for(let i=0;i<1000*n;i++){
  const j=i%n,r=ecosystemStep(s,{moisture:j>=5*n/12&&j<9*n/12?1:0},1/n);s=r.state;
  err=Math.max(err,Math.abs(total(s)-20));
  if(i>=999*n){min=Math.min(min,s.animals);max=Math.max(max,s.animals);}
  if((i+1)===100*n)console.log(JSON.stringify({n,h,year:100,animals:s.animals,wood:s.wood}));
 }
 console.log(JSON.stringify({n,h,year:1000,animals:s.animals,wood:s.wood,min,max,err}));
}
