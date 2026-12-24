import {regeneratePlant,protectGrowth,consumerBudget,animalN,animalP} from './dawn-lab-primary-food.mjs';
// Closed CNP, kg/m²; prescribed moisture/light and unlimited atmospheric oxygen.
// Detailed: two litter fractions with identical decay rates; reduced: one litter pool.
export function initialLocal(reduced=false){
 return {plants:{p:{carbon:.02,rootC:.008,seedC:.002,nitrogen:.003,phosphorus:.0003}},grazer:{body:.001,reserve:.0001},predator:{body:.0002,reserve:.00002},scavenger:{body:.0001,reserve:0},carcass:[.001,.0001,.00001],litter:reduced?[[.01,.001,.0001]]:[[.006,.0006,.00006],[.004,.0004,.00004]],mineral:[.1,.01,.001]};
}
export function localTotals(s){
 const p=s.plants.p,t=[p.carbon+p.rootC+p.seedC,p.nitrogen,p.phosphorus];
 for(const a of [s.grazer,s.predator,s.scavenger]){t[0]+=a.body+a.reserve;t[1]+=a.body*animalN;t[2]+=a.body*animalP;}
 for(const a of [s.carcass,...s.litter,s.mineral])for(let k=0;k<3;k++)t[k]+=a[k];
 return t;
}
const add=(a,b)=>{for(let k=0;k<3;k++)a[k]+=b[k];};
const take=(a,q)=>{const f=a[0]?Math.min(1,q/a[0]):0,b=a.map(x=>x*f);for(let k=0;k<3;k++)a[k]-=b[k];return b;};
export function localStep(s,dt,wet,{regeneration=true,reserveDays=60,predation=true,forageRate=8,diagnostic=null,litterRates=null,escapeScale=0,refugeFraction=0,switchScale=0,carrionEnabled=true,decayCache=null}={}){
 if(regeneration)s.plants=regeneratePlant(s,{dt,moisture:wet}).plants;
 let p=s.plants.p;
 const growth=Math.min(s.mineral[0],s.mineral[1]/animalN,s.mineral[2]/animalP,p.carbon*2*wet*dt);
 add(s.mineral,[-growth,-growth*animalN,-growth*animalP]);p.carbon+=growth;p.nitrogen+=growth*animalN;p.phosphorus+=growth*animalP;
 if(regeneration){s.plants=protectGrowth(s,growth).plants;p=s.plants.p;}
 const plantTake=q=>{const f=q/(p.carbon+p.rootC+p.seedC||1),b=[q,p.nitrogen*f,p.phosphorus*f];p.carbon-=q;p.nitrogen-=b[1];p.phosphorus-=b[2];return b;};
 const litter=plantTake(p.carbon*(-Math.expm1(-(.2+1-wet)*dt)));
 for(const a of s.litter)add(a,litter.map(x=>x/s.litter.length));
 const feed=(key,offers,debit)=>{
  const a=s[key],z=consumerBudget(a,offers.map(b=>({C:b[0],N:b[1],P:b[2]})),{dt,reserveDays});
  if(diagnostic){diagnostic[key+'Intake']=(diagnostic[key+'Intake']??0)+z.consumed.reduce((a,b)=>a+b.C,0);diagnostic[key+'NetBody']=(diagnostic[key+'NetBody']??0)+z.body-a.body;if(key==='predator'){diagnostic.predation=(diagnostic.predation??0)+z.consumed[0].C;diagnostic.predatorCarrion=(diagnostic.predatorCarrion??0)+z.consumed[1].C;}}
  z.consumed.forEach((b,i)=>debit[i](b.C));
  s[key]={body:z.body,reserve:z.reserve};add(s.carcass,[z.carcassC,z.carcassN,z.carcassP]);add(s.mineral,[z.resp,z.wasteN,z.wasteP]);
 };
 const plantOffer=Math.min(p.carbon,s.grazer.body*forageRate*dt*wet*p.carbon/(p.carbon+.001)),pf=plantOffer/(p.carbon+p.rootC+p.seedC||1);
 feed('grazer',[[plantOffer,p.nitrogen*pf,p.phosphorus*pf]],[plantTake]);
 const prey=s.grazer,preyC=prey.body+prey.reserve,accessible=preyC*(1-refugeFraction),escape=escapeScale>0?preyC/(preyC+escapeScale):1,preference=switchScale>0?preyC/(preyC+switchScale*s.carcass[0]+1e-30):1,preyOffer=predation?Math.min(accessible,s.predator.body*4*dt*accessible/(accessible+.0001+s.predator.body)*escape*preference):0,f=preyC?preyOffer/preyC:0;
 const carrOffer=carrionEnabled?Math.min(s.carcass[0],s.predator.body*dt*(switchScale>0?1+3*(1-preference):1)):0,cf=s.carcass[0]?carrOffer/s.carcass[0]:0;
 feed('predator',[[preyOffer,prey.body*animalN*f,prey.body*animalP*f],s.carcass.map(x=>x*cf)],[q=>{const f=preyC?q/preyC:0;prey.body*=1-f;prey.reserve*=1-f;},q=>take(s.carcass,q)]);
 // Simultaneous carcass bids, bounded by shared stock. Microbial mineralization is a coarse flux.
 const stock=s.carcass[0],sc=Math.min(stock,s.scavenger.body*2*dt),micro=stock*(-Math.expm1(-wet*dt)),scale=stock?Math.min(1,stock/(sc+micro||1)):0;
 const q=sc*scale,m=micro*scale,frac=stock?q/stock:0,offer=s.carcass.map(x=>x*frac);
 const mineral=take(s.carcass,m);add(s.mineral,mineral);
 feed('scavenger',[offer],[q=>take(s.carcass,q)]);
 for(const [i,a] of s.litter.entries()){const fraction=decayCache?decayCache[wet][i]:-Math.expm1(-(litterRates?.[i]??.4)*wet*dt);if(decayCache){for(let k=0;k<3;k++){const q=a[k]*fraction;a[k]-=q;s.mineral[k]+=q;}}else add(s.mineral,take(a,a[0]*fraction));}
 return s;
}
