import {regenerationStep} from '../../engine/src/models/dawn-lab-regeneration.mjs';
const n=768,dt=1/n,p={growth:30},initial={shoot:0,root:20,seed:10,litter:0,mineral:19.55};
const wet=i=>i%n>=n/4&&i%n<n/4+n/6?1:0;
let base=initial;for(let i=0;i<200*n;i++)base=regenerationStep(base,{...p,moisture:wet(i)},dt).state;
for(const rate of [0,.5,2,8,Infinity])for(const demand of [0,100,300,600,1200]){
let s={...base},waste=0,exportN=0,removed=0,err=0,annual=0,final=0,recovery=null,streak=0,stressRoot=0;
for(let i=0;i<130*n;i++){
const returned=rate===Infinity?waste:waste*(-Math.expm1(-rate*dt));waste-=returned;s.mineral+=returned;
const r=regenerationStep(s,{...p,moisture:wet(i),harvest:i<30*n?demand:0},dt);s=r.state;removed+=r.removed;
if(rate===0)exportN+=r.removed*.015;else if(rate===Infinity)s.mineral+=r.removed*.015;else waste+=r.removed*.015;
err=Math.max(err,Math.abs(s.mineral+.015*(s.shoot+s.root+s.seed+s.litter)+waste+exportN-20));annual+=r.production;
if(i===30*n-1)stressRoot=s.root;
if(i%n===n-1){const y=(i+1)/n;if(y>30){streak=annual>=.95*466.7002792544799?streak+1:0;if(streak===3&&recovery===null)recovery=y-30-2;}if(y>120)final+=annual/10;annual=0;}
}console.log(JSON.stringify({rate:String(rate),demand,removed,exportN,stressRoot,final,recovery,err}));
}
for(const drought of [false,true]){let s={...base},annual=0,recovery=null,streak=0,minimum=Infinity;for(let i=0;i<100*n;i++){const r=regenerationStep(s,{...p,moisture:drought&&i<5*n?0:wet(i)},dt);s=r.state;annual+=r.production;if(i<5*n)minimum=Math.min(minimum,s.root);if(i%n===n-1){const y=(i+1)/n;if(y>5){streak=annual>=.95*466.7002792544799?streak+1:0;if(streak===3&&recovery===null)recovery=y-5-2;}annual=0;}}console.log(JSON.stringify({drought,recovery,minimum}));}
