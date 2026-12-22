import {regenerationStep} from '../../engine/src/models/dawn-lab-regeneration.mjs';
for(const n of [48,192,768])for(const months of [2,4,6]){
 let s={shoot:0,root:20,seed:10,litter:0,mineral:19.55},err=0,dmErr=0,prod=0,post=0,minRoot=Infinity,minSeed=Infinity,pre=null,after=null;
 for(let i=0;i<200*n;i++){
 const year=Math.floor(i/n),wet=i%n>=n/4&&i%n<n/4+months*n/12;
 const r=regenerationStep(s,{moisture:wet&&!(year>=100&&year<105)?1:0},1/n);s=r.state;
 err=Math.max(err,Math.abs(r.nResidual));dmErr=Math.max(dmErr,Math.abs(r.dmResidual));
 if(year>=90&&year<100)prod+=r.production/10;
 if(year>=190)post+=r.production/10;
 if(year>=100&&year<105){minRoot=Math.min(minRoot,s.root);minSeed=Math.min(minSeed,s.seed);}
 if(i===100*n-1)pre={...s};if(i===105*n-1)after={...s};
 }
 console.log(JSON.stringify({n,months,prod,post,minRoot,minSeed,pre,after,err,dmErr}));
}
