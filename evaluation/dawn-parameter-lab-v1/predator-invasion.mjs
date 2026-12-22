import {predatorStep} from '../../engine/src/models/dawn-lab-predator.mjs';
const initial={grass:0,dryGrass:0,wood:0,leaf:0,litter:0,litterN:0,mineral:20,soil:1,animals:.1,wasteN:0,reserve:0,predators:0,predatorReserve:0,carcassN:0};initial.mineral-=initial.animals;
for(const n of [48,192]){
 const forcing=i=>({moisture:i%n>=20*n/48&&i%n<36*n/48?1:0,animal:{selection:'quality',searchHalfSaturation:10,energy:{reserveDays:60}}});
 let mature=initial;for(let i=0;i<300*n;i++)mature=predatorStep(mature,forcing(i),1/n).state;
 for(const [density,killRate] of [[0,12],[.001,6],[.001,12],[.001,24],[.1,12]]){
 let s={...mature,predators:density,mineral:mature.mineral-2*density},err=0,ee=0,lo=Infinity,hi=0,grass=0,prey=0,pred=0,kills=0;
 for(let i=0;i<1000*n;i++){const r=predatorStep(s,{...forcing(i),predator:{killRate}},1/n);s=r.state;err=Math.max(err,Math.abs(r.nResidual));ee=Math.max(ee,Math.abs(r.predatorEnergy.energyResidual));if(i>=900*n){lo=Math.min(lo,s.predators);hi=Math.max(hi,s.predators);grass+=s.grass/(100*n);prey+=s.animals/(100*n);pred+=s.predators/(100*n);kills+=r.kills/100;}}
 console.log(JSON.stringify({n,density,killRate,grass,prey,pred,lo,hi,kills,err,ee}));
 }
}
