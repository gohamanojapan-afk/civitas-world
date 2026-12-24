import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {oceanNetworkStep,landWater} from '../../engine/src/models/dawn-lab-ocean-network.mjs';
import {basinGeometry} from '../../engine/src/models/dawn-lab-terrain-spill.mjs';
import {strategyCompetitionStep} from '../../engine/src/models/dawn-lab-plant-strategy-competition.mjs';
import {necromassStep} from '../../engine/src/models/dawn-lab-microbial-necromass.mjs';
import {autonomousSurvivalStep} from '../../engine/src/models/dawn-lab-microbial-autonomous-survival.mjs';

// Synthetic forcing, NOT observed climate; rain weights drive a finite closed water cycle.
// Equal areas; independent synthetic validation layout specified before running, never tuned.
const climate={
 dry:{rain:80,temp:28,pet:900,light:1},
 humid:{rain:1800,temp:26,pet:750,light:.8},
 cold:{rain:350,temp:2,pet:180,light:.5},
 temperate:{rain:700,temp:14,pet:450,light:.8}
};
const names=Object.keys(climate),guildNames=['decomposer','ammonia','nitrite','denitrifier','fixer','solubilizer'];
const elev=[[24,20,16,20,24],[16,12,8,12,16],[8,6,4,6,8],[4,2,2,3,4],[0,0,1,2,3]];
const cases=['mixed','uniform-climate','uniform-minerals','fixed-cover','independent-layout'];
const group=(i,independent=false)=>names[Math.floor((independent?i:(i%5)*5+Math.floor(i/5))*4/25)];
const mean=(xs)=>xs.reduce((a,b)=>a+b,0)/xs.length;
const avgClimate=Object.fromEntries(Object.keys(climate.dry).map(k=>[k,mean(Array.from({length:25},(_,i)=>climate[group(i)][k]))]));
const area=2e6,years=5;
const plantC=s=>{const p=s.plants.p;return p.carbon+p.reserveC+(p.rootC??0)+(p.supportC??0);};
const microbial=(s,phase)=>Object.values(s.guilds).reduce((a,g)=>a+g[phase],0);
const totals=s=>{const p=s.plants.p,r=s.resources,b=microbial(s,'active')+microbial(s,'dormant');return [plantC(s)+r.co2+r.labileC+b+s.deadC,p.nitrogen+r.n2+r.ammonium+r.nitrite+r.nitrate+b*.1+s.deadN,p.phosphorus+r.phosphate+b*.01+s.deadP];};
const cover=s=>-Math.expm1(-plantC(s)/.1); // provisional shared carbon-to-cover relation, not LAI calibration
const mineralFactors=Array.from({length:25},(_,i)=>i%2===0?.6:1.4);
const mineralMean=mean(mineralFactors);
function init(i,uniform){
 const f=uniform?1:mineralFactors[i]/mineralMean;
 return {plants:{p:{carbon:.01,reserveC:.002,rootC:.004,nitrogen:.0005,phosphorus:.00005}},
 guilds:Object.fromEntries(guildNames.map(k=>[k,{active:.001,dormant:0}])),
 deadC:.03,deadN:.003,deadP:.0003,
 resources:{n2:1,oxygen:.003,labileC:.01,ammonium:.001*f,nitrite:0,nitrate:.001*f,phosphate:.003*f,co2:1}};
}
function check(s){
 const vals=[...Object.values(s.plants.p),...Object.values(s.resources),s.deadC,s.deadN,s.deadP,...Object.values(s.guilds).flatMap(g=>[g.active,g.dormant])];
 assert.ok(vals.every(v=>Number.isFinite(v)&&v>=0),'nonnegative CNP');
}
function run(scenario,n){ // biology n/year; water four substeps per biology step
 const nodes=[],edges=[],weights=[],forcing=[],states=[],labels=[];
 for(let y=0;y<5;y++)for(let x=0;x<5;x++){
  const i=5*y+x,base=elev[y][x],closed=x>=3,terminal=closed?23:20;
  const label=group(i,scenario==='independent-layout');
  const c=scenario==='uniform-climate'?avgClimate:climate[label];labels.push(label);forcing.push(c);
  const s=init(i,scenario==='uniform-minerals');states.push(s);
  // Finite sill overflow in the second basin; same geometry and water budgets in all arms.
  nodes.push({base,bands:[{z:base+2,area:1},{z:base+5,area:2}],sy:.2,lb:[{z:base+2,area:.2,rise:.5},{z:base+2.5,area:.8,rise:2}],ground:2e5,lake:0,pending:0,k:4,sill:closed&&i===terminal?base+4.5:base+2.05,pet:c.pet*.55,downstream:i===terminal?(closed?22:null):y<4?i+5:i-1,recharge:0,riverResidence:.1,landArea:2,soil:{surface:0,soil:50},soilParams:{capacity:100,infiltration:1800,pet:c.pet,drainage:12,surfaceEvap:c.pet*.3,vegetationCover:cover(s),rootDepth:1},rain:0});
  weights.push(c.rain);
  if(y<4)edges.push({i,j:i+5,k:200000});
  if(x<4&&x!==2)edges.push({i,j:i+1,k:200000});
 }
 const initial=states.map(totals),initialTotal=initial[0].map((_,j)=>initial.reduce((a,t)=>a+t[j]*area,0));
 let water={nodes,ocean:8e8,air:0},w0=landWater(nodes)+water.ocean;
 let waterError=0,maxLocal=[0,0,0],maxGlobal=[0,0,0],oxygenExchange=0,oxygenConsumed=0;
 const sumMoist=nodes.map(()=>0),gross=nodes.map(()=>0),rain=nodes.map(()=>0);
 const flux={rain:0,et:0,outlet:0,runoff:0,rootGroundwater:0};
 const start=performance.now();
 for(let step=0;step<years*n;step++){
  const moisture=nodes.map(()=>0),dt=1/n;
  for(let sub=0;sub<4;sub++){
   const prior=water.nodes;
   const z=oceanNetworkStep(water,edges,dt/4,{weights,evapRate:.035,rainRate:2});water=z.state;
   for(const k of Object.keys(flux)){assert.ok(Number.isFinite(z[k])&&z[k]>=0,k);flux[k]+=z[k];}
   water.nodes.forEach((v,i)=>{moisture[i]+=(prior[i].soil.soil+v.soil.soil)/800;rain[i]+=z.precipitation*weights[i]/weights.reduce((a,b)=>a+b,0)/(3e6)*1000;});
   waterError=Math.max(waterError,Math.abs(landWater(water.nodes)+water.ocean+water.air-w0),Math.abs(z.residual));
   assert.ok(waterError/w0<1e-10);
   assert.ok([water.ocean,water.air,...water.nodes.flatMap(v=>[v.ground,v.lake,v.pending,v.soil.soil,v.soil.surface])].every(v=>Number.isFinite(v)&&v>=0));
  }
  for(let i=0;i<25;i++){
   let s=states[i],p=s.plants.p,r=s.resources,c=forcing[i],m=moisture[i];
   assert.ok(m>=0&&m<=1+1e-12);
   // Q10 is a provisional climatic multiplier; moisture fraction is NOT measured water activity.
   const thermal=2**((c.temp-20)/10),h=dt*thermal;
   sumMoist[i]+=m*dt;
   // W3 carbon assimilation, finite local CO2 and environmental inputs; no enforced biomass floor.
   const assim=Math.min(r.co2,p.carbon*.8*h*m*c.light);
   gross[i]+=assim;
   // Prescribed oxygen boundary; log net replenishment and consumption separately.
   oxygenExchange+=(.003-r.oxygen)*area;
   s={...s,plants:{p:{...p,reserveC:p.reserveC+assim}},resources:{...r,co2:r.co2-assim,oxygen:.003}};
   const decomposed=necromassStep(s,{dt:h,moisture:m});
   const survival=autonomousSurvivalStep(decomposed.state,{dt:h,environmentStress:1-m});
   s=strategyCompetitionStep(survival.state,{dt:h,maintenance:survival.maintenance,moisture:m,rate:.2*m,microbialGrowthRate:m,scaleBids:true}).state;
   oxygenConsumed+=(.003-s.resources.oxygen)*area;
   check(s);states[i]=s;
   totals(s).forEach((v,j)=>{maxLocal[j]=Math.max(maxLocal[j],Math.abs(v-initial[i][j]));});
   if(scenario!=='fixed-cover')water.nodes[i]={...water.nodes[i],soilParams:{...water.nodes[i].soilParams,vegetationCover:cover(s)}};
  }
  initialTotal.forEach((v,j)=>{maxGlobal[j]=Math.max(maxGlobal[j],Math.abs(states.reduce((a,s)=>a+totals(s)[j]*area,0)-v));});
  assert.ok(maxLocal.every(e=>e<1e-10));
  assert.ok(maxGlobal.every((e,j)=>e/initialTotal[j]<1e-10));
 }
 assert.ok(Math.abs(oxygenExchange-oxygenConsumed+states.reduce((a,s)=>a+(.003-s.resources.oxygen)*area,0))<1e-6);
 const tiles=states.map((s,i)=>({i,group:labels[i],temp:forcing[i].temp,rain:rain[i]/years,moisture:sumMoist[i]/years,soil:water.nodes[i].soil.soil,plant:plantC(s)*1000,active:microbial(s,'active')*1000,dormant:microbial(s,'dormant')*1000,litter:s.deadC*1000,mineralN:(s.resources.ammonium+s.resources.nitrite+s.resources.nitrate)*1000,phosphate:s.resources.phosphate*1000,gross:gross[i]*1000/years,cover:cover(s),lake:water.nodes[i].lake,depth:basinGeometry(water.nodes[i].lb,water.nodes[i].lake).level-(water.nodes[i].base+2)}));
 const metrics=['rain','moisture','soil','plant','active','dormant','litter','mineralN','phosphate','gross','cover','lake','depth'];
 const groups=Object.fromEntries(names.map(label=>[label,Object.fromEntries(metrics.map(k=>[k,mean(tiles.filter(t=>t.group===label).map(t=>t[k]))]))]));
 return {n,scenario,ms:performance.now()-start,initialTotal,maxLocal,maxGlobal,waterError,oxygenExchange,oxygenConsumed,flux,groups,tiles};
}
const metrics=['moisture','soil','plant','active','dormant','litter','mineralN','phosphate','gross','cover','lake','depth'];
const errors=(a,b)=>Object.fromEntries(metrics.map(k=>{
 const dif=b.tiles.map((t,i)=>Math.abs(t[k]-a.tiles[i][k]));
 const scale=Math.max(1e-12,...b.tiles.map(t=>Math.abs(t[k])));
 return [k,{maxAbs:Math.max(...dif),normalized:Math.max(...dif)/scale}];
}));
let mixedInitial;
for(const scenario of cases){
 const runs=[12,48,192].map(n=>run(scenario,n)),[a,b,c]=runs;
 if(mixedInitial)assert.ok(c.initialTotal.every((v,j)=>Math.abs(v-mixedInitial[j])/Math.max(1,v)<1e-12));
 if(scenario==='mixed')mixedInitial=c.initialTotal;
 const coarse=errors(a,b),fine=errors(b,c);
 assert.ok(Object.values(fine).every(x=>Number.isFinite(x.normalized)));
 const resolutionGate=Object.fromEntries(Object.entries(fine).map(([k,v])=>[k,v.normalized<=.05]));
 // Diagnostic gate: failing metrics remain open; CI checks conservation and finite results, not ecosystem outcomes.
 console.log(JSON.stringify({scenario,coarse,fine,resolutionGate,runtimes:runs.map(r=>r.ms),maxWater:Math.max(...runs.map(r=>r.waterError)),maxCNP:[0,1,2].map(j=>Math.max(...runs.map(r=>r.maxLocal[j]))),fin:c}));
}
