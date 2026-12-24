import assert from 'node:assert/strict';
import {run,errors} from './ideal-region-transport.mjs';
import {reactiveHabitat,aquaticTotals,aquaticMetabolismStep} from '../../engine/src/models/dawn-lab-aquatic-metabolism.mjs';
import {primaryStep,grazeStep,foodTotals,energyPerC,riparianTransfer,migrateGuild,consumerBudget,regeneratePlant,protectGrowth} from '../../engine/src/models/dawn-lab-primary-food.mjs';
const totals=s=>aquaticTotals(s).slice(0,3).map((x,j)=>x+foodTotals(s)[j]);
const closed=(a,b)=>assert.ok(totals(a).every((x,j)=>Math.abs(x-totals(b)[j])<1e-12));
const seed=()=>{let s=reactiveHabitat(['decomposer']);Object.assign(s.resources,{co2:.01,ammonium:.001,phosphate:.0001,oxygen:.01});s.phyto={body:.001,reserve:0};s.grazer={body:.0001};s.guilds.decomposer.active=.001;return s;};
const params={dt:.1,volume:100,area:100,surface:100,temp:20,light:1};
const a=seed(),lit=primaryStep(a,params);
assert.ok(lit.fixed>0&&lit.growth>0&&lit.death>0&&lit.captured<=lit.incident*.02);closed(a,lit.state);
for(const [k,change] of [['dark',s=>{}],['C',s=>s.resources.co2=0],['N',s=>s.resources.ammonium=0],['P',s=>s.resources.phosphate=0],['seed',s=>s.phyto.body=0],['dry',s=>{}]]){
 const s=seed();change(s);const z=primaryStep(s,{...params,light:k==='dark'?0:1,volume:k==='dry'?0:100});
 assert.equal(z.growth,0,k);if(['dark','C','seed','dry'].includes(k))assert.equal(z.fixed,0,k);closed(s,z.state);
}
const energy=primaryStep(a,{...params,surface:1e-7,volume:1e-7});assert.ok(energy.fixed<=energy.incident*.02/energyPerC&&energy.fixed<lit.fixed);closed(a,energy.state);
const g=grazeStep(lit.state,{dt:.1,temp:20,aquatic:true});assert.ok(g.food>0&&g.births>0);closed(lit.state,g.state);
const d=aquaticMetabolismStep(g.state,{dt:.1,volume:100,area:100,temp:20,kind:'lake'});assert.ok(d.released>0);closed(g.state,d.state);
console.log(JSON.stringify({pulse:'passed',lit:lit.growth,dark:0,energyLimited:energy.fixed,grazed:g.food,decay:d.released}));
const shore=seed(),fish=seed();shore.predator={body:.001};fish.predator={body:.002};
const pairBefore=totals(shore).map((v,j)=>v+totals(fish)[j]);
const cross=riparianTransfer(shore,fish,{dt:.1});
assert.ok(cross.food>0);
assert.ok(pairBefore.every((v,j)=>Math.abs(v-totals(cross.land)[j]-totals(cross.water)[j])<1e-12));
assert.equal(riparianTransfer(shore,fish,{dt:.1,wet:false}).food,0);
console.log(JSON.stringify({riparianPulse:cross.food,oxygen:cross.oxygen}));
const migrants=[{grazer:{body:1}},{grazer:{body:0}},{grazer:{body:0}}];
const move=migrateGuild(migrants,[[0,1]],'grazer',(s,i)=>i,.5);
assert.ok(move.moved>0&&migrants[1].grazer.body>0&&migrants[2].grazer.body===0);
assert.ok(Math.abs(migrants.reduce((a,s)=>a+s.grazer.body,0)-1)<1e-12);
// Isolated conservation and common intake tests, before network integration.
const plant={plants:{p:{carbon:0,rootC:.004,seedC:.001,reserveC:0,nitrogen:.0005,phosphorus:.00005}}};
const sprouted=regeneratePlant(plant,{dt:.1,moisture:1});
assert.ok(sprouted.plants.p.carbon>0);
const protectedPlant=protectGrowth(sprouted,sprouted.plants.p.carbon);
assert.ok(Math.abs(['carbon','rootC','seedC'].reduce((a,k)=>a+protectedPlant.plants.p[k],0)-.005)<1e-12);
for(const n of [96,384,768]){
 let s={body:.001,reserve:0,carcassC:0,carcassN:0,carcassP:0},resp=0,food=0,wasteN=0,wasteP=0;
 for(let i=0;i<n;i++){
  const q=i<n/2?.004/n:0,z=consumerBudget(s,[{C:q,N:q*.1,P:q*.01},{C:q,N:q*.1,P:q*.01}],{dt:1/n});
  const c=z.consumed.reduce((a,x)=>a+x.C,0);assert.ok(c<=s.body*2/n+1e-15);food+=c;resp+=z.resp;wasteN+=z.wasteN;wasteP+=z.wasteP;s=z;
  assert.ok(Math.abs(.001+food-s.body-s.reserve-s.carcassC-resp)<1e-12);
  assert.ok(Math.abs(.0001+food*.1-s.body*.1-s.carcassN-wasteN)<1e-12);
  assert.ok(Math.abs(.00001+food*.01-s.body*.01-s.carcassP-wasteP)<1e-12);
 }
 console.log(JSON.stringify({reservePulse:n,body:s.body,reserve:s.reserve,carcass:s.carcassC,food,resp}));
}

console.log(JSON.stringify({stage:'local',status:'passed'}));
if(process.argv.includes('--long')){
const arms=[['mixed','dark',true,false],['mixed','producer',false,false],['mixed','food-web',false,true],['independent-layout','food-web',false,true]];
let initial;
for(const [scenario,arm,dark,grazing] of arms){
 const options={years:3,capillary:true,aquatic:true,primary:true,dark,grazing};
 const runs=[96,384].map(n=>run(scenario,'both',n,true,options)),[a,b]=runs;
 if(initial)assert.ok(b.initialTotal.every((v,i)=>Math.abs(v-initial[i])/v<1e-12));else initial=b.initialTotal;
 for(const z of runs){
  const aquatic=['lake','river','ocean'].map(k=>z.foodFlux[k]);
  if(dark)assert.ok(aquatic.every(f=>f.fixed===0&&f.growth===0));else assert.ok(aquatic.every(f=>f.fixed>0));
  if(grazing)assert.ok(z.foodFlux.land.food>0&&aquatic.some(f=>f.food>0));
  else assert.ok(Object.values(z.foodFlux).every(f=>f.food===0));
  assert.ok(aquatic.every(f=>f.captured<=f.incident*.02+1e-6));
 }
 const fine=errors(a,b);
 for(const k of ['phyto','landGrazer','waterGrazer']){
  const dif=b.tiles.map((t,i)=>Math.abs(t[k]-a.tiles[i][k]));fine[k]={maxAbs:Math.max(...dif),normalized:Math.max(...dif)/Math.max(1e-12,...b.tiles.map(t=>t[k]))};
 }
 for(const k of ['body','reserve','grazer']){const v=Math.abs(b.seaFood[k]-a.seaFood[k]);fine['sea_'+k]={maxAbs:v,normalized:v/Math.max(1e-12,b.seaFood[k])};}
 const gate=Object.fromEntries(Object.entries(fine).map(([k,v])=>[k,v.normalized<=.05]));
 console.log(JSON.stringify({scenario,arm,fine,gate,runtimes:runs.map(r=>r.ms),maxWater:Math.max(a.waterError,b.waterError),maxCNP:a.maxLocal.map((v,i)=>Math.max(v,b.maxLocal[i])),fin:b}));
}

// Independent layout is not used to select parameters.
for(const scenario of ['mixed','independent-layout']){
 const options={years:3,capillary:true,aquatic:true,primary:true,grazing:true,photic:true,phytoMobile:1,predators:true};
 const a=run(scenario,'both',96,true,{...options,aquaticSubsteps:4}),b=run(scenario,'both',384,true,{...options,aquaticSubsteps:2});
 const fine=errors(a,b);
 for(const k of ['phyto','waterGrazer']){const d=Math.max(...b.tiles.map((t,i)=>Math.abs(t[k]-a.tiles[i][k])));fine[k]={maxAbs:d,normalized:d/Math.max(1e-12,...b.tiles.map(t=>t[k]))};}
 console.log(JSON.stringify({photicPilot:scenario,fine,seaFood:b.seaFood,foodFlux:b.foodFlux,maxCNP:b.maxGlobal,water:b.waterError,ms:[a.ms,b.ms]}));
}

for(const scenario of ['mixed','independent-layout']){
 const options={years:3,capillary:true,aquatic:true,primary:true,grazing:true,photic:true,phytoMobile:1,predators:true,aquaticSubsteps:4};
 const a=run(scenario,'both',96,true,options),b=run(scenario,'both',96,true,{...options,riparian:true});
 assert.deepEqual(a.initialTotal,b.initialTotal);assert.equal(a.riparianFood,0);assert.ok(b.riparianFood>0);
 console.log(JSON.stringify({riparianPilot:scenario,food:b.riparianFood,maxCNP:b.maxGlobal,water:b.waterError,control:a.foodFlux,connected:b.foodFlux}));
}

for(const scenario of ['mixed','independent-layout']){
 const options={years:3,capillary:true,aquatic:true,primary:true,grazing:true,photic:true,phytoMobile:1,predators:true,aquaticSubsteps:4,riparian:true};
 const a=run(scenario,'both',96,true,options),b=run(scenario,'both',96,true,{...options,scavengers:true});
 assert.ok(a.initialTotal.every((v,j)=>Math.abs(v-b.initialTotal[j])<1e-12*v));assert.equal(a.scavengerFood,0);assert.ok(b.scavengerFood>0);
 console.log(JSON.stringify({scavengerPilot:scenario,food:b.scavengerFood,maxCNP:b.maxGlobal,water:b.waterError,controlLitter:a.groups,connectedLitter:b.groups}));
}

for(const scenario of ['mixed','independent-layout']){
 const options={years:10,capillary:true,aquatic:true,primary:true,grazing:true,photic:true,phytoMobile:1,predators:true,aquaticSubsteps:4,riparian:true,scavengers:true};
 const a=run(scenario,'both',96,true,options),b=run(scenario,'both',96,true,{...options,migration:true});
 assert.deepEqual(a.initialTotal,b.initialTotal);assert.ok(Object.values(a.migrationFlux).every(v=>v===0));assert.ok(Object.values(b.migrationFlux).every(v=>v>0));
 console.log(JSON.stringify({migrationPilot:scenario,flux:b.migrationFlux,control:a.history,connected:b.history,maxCNP:b.maxGlobal,water:b.waterError,ms:[a.ms,b.ms]}));
}

// Diagnose collapse without forcing persistence or changing coefficients.
for(const [arm,extra] of [['no-feeding',{landGrazing:false,waterGrazing:false}],['no-land-feeding',{landGrazing:false}],['no-water-feeding',{waterGrazing:false}],['fine',{migration:true}]]){
 const options={years:10,capillary:true,aquatic:true,primary:true,grazing:true,photic:true,phytoMobile:1,predators:true,aquaticSubsteps:arm==='fine'?2:4,riparian:true,scavengers:true,...extra};
 const z=run('mixed','both',arm==='fine'?384:96,true,options);
 console.log(JSON.stringify({collapseDiagnosis:arm,history:z.history,foodFlux:z.foodFlux,groups:z.groups,maxCNP:z.maxGlobal,water:z.waterError,ms:z.ms}));
}

for(const scenario of ['mixed','independent-layout']){
 const z=run(scenario,'both',96,true,{years:10,capillary:true,aquatic:true,primary:true,grazing:true,photic:true,phytoMobile:1,predators:true,aquaticSubsteps:4,riparian:true,scavengers:true,migration:true,intakeCap:true});
 console.log(JSON.stringify({intakeDiagnosis:scenario,history:z.history,foodFlux:z.foodFlux,maxCNP:z.maxGlobal,water:z.waterError,ms:z.ms}));
}

// ECO-002/003: matched inventory, separate mechanism arms and finer combined reference.
for(const scenario of ['mixed','independent-layout']){
 const options={years:10,capillary:true,aquatic:true,primary:true,grazing:true,photic:true,phytoMobile:1,predators:true,aquaticSubsteps:4,riparian:true,scavengers:true,migration:true,intakeCap:true};
 let initial;
 for(const [arm,n,extra] of [['control',96,{}],['access',96,{access:true}],['interference',96,{interference:1}],['combined',96,{access:true,interference:1}],['fine',384,{access:true,interference:1,aquaticSubsteps:2}]]){
  const z=run(scenario,'both',n,true,{...options,...extra});
  if(initial)assert.deepEqual(z.initialTotal,initial);else initial=z.initialTotal;
  console.log(JSON.stringify({reusePilot:scenario,arm,n,history:z.history,foodFlux:z.foodFlux,maxCNP:z.maxGlobal,water:z.waterError,ms:z.ms}));
 }
}

for(const scenario of ['mixed','independent-layout']){
 const options={years:10,capillary:true,aquatic:true,primary:true,grazing:true,photic:true,phytoMobile:1,predators:true,aquaticSubsteps:4,riparian:true,scavengers:true,migration:true,intakeCap:true,access:true,interference:1};
 let initial;
 for(const [arm,n,extra] of [['control',96,{}],['regeneration',96,{regeneration:true}],['fine',384,{regeneration:true,aquaticSubsteps:2}]]){
 const z=run(scenario,'both',n,true,{...options,...extra});if(initial)assert.deepEqual(z.initialTotal,initial);else initial=z.initialTotal;
 console.log(JSON.stringify({regenerationPilot:scenario,arm,n,history:z.history,maxCNP:z.maxGlobal,water:z.waterError,ms:z.ms}));
 }
}

}
