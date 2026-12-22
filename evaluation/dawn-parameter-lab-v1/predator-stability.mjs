import {predatorStep} from '../../engine/src/models/dawn-lab-predator.mjs';
const initial={grass:0,dryGrass:0,wood:0,leaf:0,litter:0,litterN:0,mineral:19.9,soil:1,animals:.1,wasteN:0,reserve:0,predators:0,predatorReserve:0,carcassN:0};
for(const n of [48,192]){
 const forcing=i=>({moisture:i%n>=5*n/12&&i%n<9*n/12?1:0,animal:{selection:'quality',searchHalfSaturation:10,energy:{reserveDays:60}}});
 let mature=initial;for(let i=0;i<300*n;i++)mature=predatorStep(mature,forcing(i),1/n).state;
 for(const [name,predator] of [['A',{}],['B',{interference:30}],['C',{responsePower:2}],['D',{limitHunting:true}],['E',{interference:30,responsePower:2,limitHunting:true}]])for(const density of [.001,.1]){
 let s={...mature,predators:density,mineral:mature.mineral-2*density},min=Infinity,max=0,mean=0,prey=0,grass=0,err=0,ee=0;
 for(let i=0;i<2000*n;i++){const r=predatorStep(s,{...forcing(i),predator},1/n);s=r.state;err=Math.max(err,Math.abs(r.nResidual));ee=Math.max(ee,Math.abs(r.predatorEnergy.energyResidual));if(i>=1000*n){min=Math.min(min,s.predators);max=Math.max(max,s.predators);mean+=s.predators/(1000*n);prey+=s.animals/(1000*n);grass+=s.grass/(1000*n);}}
 console.log(JSON.stringify({n,name,density,min,max,mean,prey,grass,err,ee}));
 }
}
