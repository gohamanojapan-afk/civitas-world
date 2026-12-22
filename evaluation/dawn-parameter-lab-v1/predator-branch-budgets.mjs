import {predatorStep} from '../../engine/src/models/dawn-lab-predator.mjs';
const n=192,dt=1/n,initial={grass:0,dryGrass:0,wood:0,leaf:0,litter:0,litterN:0,mineral:19.9,soil:1,animals:.1,wasteN:0,reserve:0,predators:0,predatorReserve:0,carcassN:0};
const forcing=i=>({moisture:i%n>=n/4&&i%n<n/4+n/6?1:0,animal:{selection:'quality',searchHalfSaturation:10,energy:{reserveDays:60}}});
let mature=initial;for(let i=0;i<300*n;i++)mature=predatorStep(mature,forcing(i),dt).state;
mature={...mature,predators:.001,mineral:mature.mineral-.002};
function run(s,alpha,years=1000,drought=false){let avg={},err=0;for(let i=0;i<years*n;i++){const p=forcing(i);if(drought&&i<5*n)p.moisture=0;const r=predatorStep(s,{...p,predator:{interference:alpha}},dt);s=r.state;err=Math.max(err,Math.abs(r.nResidual));if(i>=(years-200)*n){const v={grassN:s.grass*.015,dryN:s.dryGrass*.015,woodN:s.wood*.003,leafN:s.leaf*.02,litterN:s.litterN,mineral:s.mineral,wasteN:s.wasteN,carcassN:s.carcassN,preyN:s.animals,predN:s.predators*2,preyReserve:s.reserve,predReserve:s.predatorReserve,production:r.production*n,kills:r.kills*n,predFood:r.foodEnergy*n,predDeficit:r.predatorEnergy.deficit};for(const k in v)avg[k]=(avg[k]??0)+v[k]/(200*n);}}return {s,avg,err};}
let low=run(mature,20).s;const high=run(mature,30);const l=run(low,30);console.log(JSON.stringify({branch:'low',...l.avg,err:l.err}));console.log(JSON.stringify({branch:'high',...high.avg,err:high.err}));
for(const [branch,s] of [['low',l.s],['high',high.s]]){const r=run(s,30,1000,true);console.log(JSON.stringify({branch:branch+' drought',...r.avg,err:r.err}));}
low=l.s;for(const alpha of [35,40,45,50,60,80,100]){const r=run(low,alpha);low=r.s;console.log(JSON.stringify({alpha,...r.avg,err:r.err}));}
