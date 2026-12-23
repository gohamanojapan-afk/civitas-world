import assert from 'node:assert/strict';
import {scavengerStep} from '../../engine/src/models/dawn-lab-scavenger.mjs';
// Two equal-area patches; movement conserves population and carried reserve.
// No transport cost or travel time: an optimistic spatial-access bound.
function move(a,b,dt,rate,diet,mode){
 const score=x=>{const carrion=x.carcassEnergy/(2+x.carcassEnergy);return mode==='carrion'?carrion:carrion+Math.min(diet,1-carrion)*x.shoot/(10+x.shoot);};
 const delta=score(b)-score(a);
 const from=delta>=0?a:b,to=delta>=0?b:a;
 const f=-Math.expm1(-rate*Math.abs(delta)*dt);
 for(const k of ['scavengers','scavengerReserve']){
  const before=from[k]+to[k],q=from[k]*f;
  from[k]-=q;to[k]+=q;
  assert.ok(Math.abs(before-from[k]-to[k])<1e-10*Math.max(1,before));
 }
}
const init=()=>({shoot:0,root:20,seed:10,litter:0,mineral:19.55,dryGrass:0,animals:0,reserve:0,wasteN:0,predators:0,predatorReserve:0,carcassN:0,carcassEnergy:0,scavengers:0,scavengerReserve:0});
for(const n of [768]){
 const dt=1/n;
 const p=(i,j,dry=false)=>({growth:72,moisture:!dry&&i%n>=n/4&&i%n<n/4+n/3?1:0,animal:{selection:'quality',searchHalfSaturation:10,energy:{reserveDays:60}},predator:{interference:30},scavenger:{halfSaturation:2,maintenanceFraction:.4}});
 let s=init();
 for(let i=0;i<200*n;i++)s=scavengerStep(s,p(i,0),dt).state;
 s={...s,animals:.1,mineral:s.mineral-.1};
 for(let i=0;i<300*n;i++)s=scavengerStep(s,p(i,0),dt).state;
 s={...s,predators:.001,mineral:s.mineral-.002};
 for(let i=0;i<300*n;i++)s=scavengerStep(s,p(i,0),dt).state;
 s={...s,scavengers:.001,mineral:s.mineral-.001};
 for(let i=0;i<200*n;i++)s=scavengerStep(s,p(i,0),dt).state;
 for(const scenario of ['local-drought','regional-drought'])for(const rate of [0,12])for(const plantDiet of [0,.5,1])for(const mode of ['diet'])for(const area of [100,10000]){
  let events=[0,0],recolonizations=[0,0],extinct=[false,false];let x=[{...s},{...s}],maxN=0,maxE=0,annual=[],food=[0,0],plant=[0,0];
  for(let i=0;i<30*n;i++){
   move(x[0],x[1],dt/2,rate,plantDiet,mode);
   for(let j=0;j<2;j++){
    const dry=i<5*n&&(scenario==='regional-drought'||scenario==='local-drought'&&j===0);
    const cfg=p(i,j,dry);cfg.scavenger.plantDiet=plantDiet;
    const z=scavengerStep(x[j],cfg,dt);plant[j]+=z.plantEaten;assert.ok(z.state.shoot>=0);x[j]=z.state;
    maxN=Math.max(maxN,Math.abs(z.nResidual));maxE=Math.max(maxE,Math.abs(z.energyResidual));food[j]+=z.foodEnergy;
   }
   move(x[0],x[1],dt/2,rate,plantDiet,mode);
   if(i%n===n-1){
    for(let j=0;j<2;j++){const q=x[j];if(q.scavengers>0&&q.scavengers*area<1){const N=q.carcassN+q.scavengers,E=q.carcassEnergy+60*q.scavengers+q.scavengerReserve;q.carcassN=N;q.carcassEnergy=E;q.scavengers=0;q.scavengerReserve=0;if(!extinct[j])events[j]++;extinct[j]=true;}else if(extinct[j]&&q.scavengers*area>=1){recolonizations[j]++;extinct[j]=false;}}
    annual.push({year:(i+1)/n,pop:x.map(a=>a.scavengers),carcass:x.map(a=>a.carcassEnergy),herbivores:x.map(a=>a.animals),shoot:x.map(a=>a.shoot),food,plant});food=[0,0];plant=[0,0];}
  }
  assert.ok(maxN<1e-8&&maxE<1e-8);
  console.log(JSON.stringify({n,scenario,rate,plantDiet,mode,area,events,recolonizations,maxN,maxE,year5:annual[4].pop,year30:annual[29].pop}));
 }
}
