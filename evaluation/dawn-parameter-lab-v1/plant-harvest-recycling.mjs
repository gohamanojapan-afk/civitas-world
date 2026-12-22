import {regenerationStep} from '../../engine/src/models/dawn-lab-regeneration.mjs';
const n=768,p={growth:30},initial={shoot:0,root:20,seed:10,litter:0,mineral:19.55};
let s=initial;const wet=i=>i%n>=n/4&&i%n<n/4+n/6?1:0;
for(let i=0;i<200*n;i++)s=regenerationStep(s,{...p,moisture:wet(i)},1/n).state;
for(const harvest of [0,100,300,600,1200]){let x={...s},exported=0,removed=0,err=0,prod=0;for(let i=0;i<130*n;i++){const r=regenerationStep(x,{...p,moisture:wet(i),harvest:i<30*n?harvest:0},1/n);x=r.state;removed+=r.removed; x.mineral+=r.removed*.015;err=Math.max(err,Math.abs(x.mineral+.015*(x.shoot+x.root+x.seed+x.litter)-20));if(i>=120*n)prod+=r.production/10;if(i===30*n-1)console.log(JSON.stringify({harvest,root:x.root,seed:x.seed,removed}));}console.log(JSON.stringify({harvest,prod,err}));}
