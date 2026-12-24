import {foodTotals,primaryStep,grazeStep,seedFood,predatorStep,seedPredator,riparianTransfer,scavengerStep,seedScavenger,migrateGuild,regeneratePlant,protectGrowth} from '../../engine/src/models/dawn-lab-primary-food.mjs';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {pathToFileURL} from 'node:url';
import {reactiveHabitat,aquaticTotals,aquaticMetabolismStep} from '../../engine/src/models/dawn-lab-aquatic-metabolism.mjs';
import {emptyHabitat,mobileTotals,advectNetwork} from '../../engine/src/models/dawn-lab-aqueous-network.mjs';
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
const cases=[['mixed','off'],['uniform-climate','off'],['mixed','solute'],['mixed','both'],['independent-layout','off'],['independent-layout','both']];
const group=(i,independent=false)=>names[Math.floor((independent?i:(i%5)*5+Math.floor(i/5))*4/25)];
const mean=(xs)=>xs.reduce((a,b)=>a+b,0)/xs.length;
const avgClimate=Object.fromEntries(Object.keys(climate.dry).map(k=>[k,mean(Array.from({length:25},(_,i)=>climate[group(i)][k]))]));
const area=2e6;
const plantC=s=>{const p=s.plants.p;return p.carbon+p.reserveC+(p.rootC??0)+(p.supportC??0)+(p.seedC??0);};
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
export function run(scenario,mode,n,adaptive=false,{years=5,capillary=false,returnSolutes=true,capillaryMobile=.1,aquatic=false,primary=false,dark=false,grazing=false,photic=false,phytoMobile=0,aquaticSubsteps=1,predators=false,riparian=false,scavengers=false,migration=false,landGrazing=grazing,waterGrazing=grazing,intakeCap=false,access=false,interference=0,regeneration=false}={}){ // synchronized water and reactions n/year; finite O2 replenishment
 const nodes=[],edges=[],weights=[],forcing=[],states=[],labels=[];
 for(let y=0;y<5;y++)for(let x=0;x<5;x++){
  const i=5*y+x,base=elev[y][x],closed=x>=3,terminal=closed?23:20;
  const label=group(i,scenario==='independent-layout');
  const c=scenario==='uniform-climate'?avgClimate:climate[label];labels.push(label);forcing.push(c);
  const s=init(i,scenario==='uniform-minerals');states.push(s);
  // Finite sill overflow in the second basin; same geometry and water budgets in all arms.
  nodes.push({base,bands:[{z:base+2,area:1},{z:base+5,area:2}],sy:.2,lb:[{z:base+2,area:.2,rise:.5},{z:base+2.5,area:.8,rise:2}],ground:2e5,lake:0,pending:0,k:4,sill:closed&&i===terminal?base+4.5:base+2.05,pet:c.pet*.55,downstream:i===terminal?(closed?22:null):y<4?i+5:i-1,recharge:0,riverResidence:.1,landArea:2,soil:{surface:0,soil:50},soilParams:{capacity:100,infiltration:1800,pet:c.pet,drainage:12,surfaceEvap:c.pet*.3,vegetationCover:cover(s),rootDepth:1},rain:0});
  if(capillary)nodes[i].capillary={reach:3,rate:180,bands:[{z:base+5,area:2,rise:0}]};
  weights.push(c.rain);
  if(y<4)edges.push({i,j:i+5,k:200000});
  if(x<4&&x!==2)edges.push({i,j:i+1,k:200000});
 }
 let water={nodes,ocean:8e8,air:0},w0=landWater(nodes)+water.ocean;
 const make=()=>aquatic?reactiveHabitat(guildNames):emptyHabitat(guildNames);
 const waters=nodes.map(()=>Object.fromEntries(['ground','lake','river'].map(k=>[k,make()])));
 let sea=make();
 const unseeded=states.map(totals).reduce((a,t)=>a.map((v,j)=>v+t[j]*area),[0,0,0]);
 if(primary){
  assert.ok(aquatic);
  for(let i=0;i<25;i++){seedFood(states[i],states[i]);for(const k of ['lake','river'])seedFood(states[i],waters[i][k],{producer:true});}
  seedFood(states[0],sea,{producer:true});
  if(predators){for(let i=0;i<25;i++){seedPredator(states[i],states[i]);for(const k of ['lake','river'])seedPredator(states[i],waters[i][k]);}seedPredator(states[0],sea);}
  if(scavengers){for(let i=0;i<25;i++)seedScavenger(states[i]);}
 }
 const combined=(s,base)=>base(s).map((v,j)=>v+(foodTotals(s)[j]??0));
 const aqTotal=s=>combined(s,aquaticTotals);
 const tileTotal=i=>combined(states[i],totals).map((v,j)=>v+Object.values(waters[i]).reduce((a,h)=>a+aqTotal(h)[j],0));
 const initial=states.map((_,i)=>tileTotal(i)),initialTotal=initial[0].map((_,j)=>initial.reduce((a,t)=>a+t[j]*area,0)+aqTotal(sea)[j]*area);
 assert.ok(initialTotal.every((v,j)=>Math.abs(v-unseeded[j])<1e-12*Math.max(1,v)));
 const foodFlux=Object.fromEntries(['land','lake','river','ocean','landPredator','lakePredator','riverPredator','oceanPredator'].map(k=>[k,{fixed:0,growth:0,death:0,exudate:0,maintenance:0,incident:0,captured:0,heat:0,uncaptured:0,food:0,births:0,deaths:0,resp:0,oxygen:0,maxEnergyResidual:0}]));
 function record(k,z){for(const key of Object.keys(foodFlux[k]))if(key!=='maxEnergyResidual')foodFlux[k][key]+=(z[key]??0)*area;foodFlux[k].maxEnergyResidual=Math.max(foodFlux[k].maxEnergyResidual,Math.abs(z.energyResidual));assert.ok(Math.abs(z.energyResidual)<1e-6);}

 const expected=initial.map(v=>v.slice()),transported={lateral:[0,0,0,0],drain:[0,0,0,0],arrival:[0,0,0,0],exchange:[0,0,0,0],spill:[0,0,0,0],capillary:[0,0,0,0]};
 const aqFlux=Object.fromEntries(['ground','lake','river','ocean'].map(k=>[k,{growth:0,death:0,released:0,maintained:0,exchange:0,consumed:0}]));
 const trace=mode!=='off',weightSum=weights.reduce((a,b)=>a+b,0);
 const migrationFlux={herbivore:0,carnivore:0,fish:0},history=[];
 let scavengerFood=0,riparianFood=0;
 let reactionSteps=0,waterError=0,maxLocal=[0,0,0],maxGlobal=[0,0,0],oxygenExchange=0,oxygenConsumed=0;
 const sumMoist=nodes.map(()=>0),gross=nodes.map(()=>0),rain=nodes.map(()=>0);
 const flux={rain:0,et:0,outlet:0,runoff:0,rootGroundwater:0,capillary:0};
 const start=performance.now();
 for(let step=0;step<years*n;step++){
  const moisture=nodes.map(()=>0),dt=1/n;
  {
   const prior=water.nodes;
   if(step===0&&trace){const withTrace=oceanNetworkStep(water,edges,dt,{weights,evapRate:.035,rainRate:2,trace:true});const without=oceanNetworkStep(water,edges,dt,{weights,evapRate:.035,rainRate:2});assert.deepEqual(withTrace.state,without.state);}
   const z=oceanNetworkStep(water,edges,dt,{weights,evapRate:.035,rainRate:2,trace});water=z.state;
   for(const k of Object.keys(flux)){assert.ok(Number.isFinite(z[k])&&z[k]>=0,k);flux[k]+=z[k];}
   water.nodes.forEach((v,i)=>{moisture[i]+=(prior[i].soil.soil+v.soil.soil)/200;rain[i]+=z.precipitation*weights[i]/weightSum/(3e6)*1000;});
   if(trace){
    const sum=xs=>xs.reduce((a,e)=>a+e.q,0);
    for(const [q,v] of [[sum(z.transfers.lateral),z.lateral],[sum(z.soilDrain),z.drain],[sum(z.capillaryRise??[]),z.capillary],[sum(z.transfers.spills.filter(e=>e.to===null)),z.outlet]])assert.ok(Math.abs(q-v)<1e-8*Math.max(1,v));
    const adv=advectNetwork(states,waters,sea,z,{mobile:mode==='both'?.1:0,returnSolutes,phytoMobile,capillaryMobile:mode==='both'?capillaryMobile:0});sea=adv.ocean;
    adv.net.forEach((v,i)=>v.forEach((q,j)=>expected[i][j]+=q));
    for(const k of Object.keys(transported))adv.moved[k].forEach((q,j)=>transported[k][j]+=q*area);
   }
   waterError=Math.max(waterError,Math.abs(landWater(water.nodes)+water.ocean+water.air-w0),Math.abs(z.residual));
   assert.ok(waterError/w0<1e-10);
   assert.ok([water.ocean,water.air,...water.nodes.flatMap(v=>[v.ground,v.lake,v.pending,v.soil.soil,v.soil.surface])].every(v=>Number.isFinite(v)&&v>=0));
  }
  for(let i=0;i<25;i++){
   let s=states[i],c=forcing[i],m=moisture[i];
   const stressful=c.temp>20||s.resources.ammonium+s.resources.nitrate<.0001||s.resources.labileC<.001;
   const substeps=adaptive&&stressful?Math.max(1,Math.ceil(dt*768)):1;
   reactionSteps+=substeps;
   for(let sub=0;sub<substeps;sub++){
   const localDt=dt/substeps;
   if(regeneration)s=regeneratePlant(s,{dt:localDt,moisture:Math.min(1,m)});
   const p=s.plants.p,r=s.resources;
   assert.ok(m>=0&&m<=1+1e-12);
   // Q10 is a provisional climatic multiplier; moisture fraction is NOT measured water activity.
   const thermal=2**((c.temp-20)/10),h=localDt*thermal;
   sumMoist[i]+=m*localDt;
   // W3 carbon assimilation, finite local CO2 and environmental inputs; no enforced biomass floor.
   const assim=Math.min(r.co2,p.carbon*.8*h*m*c.light);
   gross[i]+=assim;
   // Prescribed oxygen boundary; log net replenishment and consumption separately.
   const supplied=(.003-r.oxygen)*(-Math.expm1(-48*localDt));
   oxygenExchange+=supplied*area;
   s={...s,plants:{p:{...p,reserveC:p.reserveC+assim}},resources:{...r,co2:r.co2-assim,oxygen:r.oxygen+supplied}};
   const oxygenBefore=s.resources.oxygen;
   const decomposed=necromassStep(s,{dt:h,moisture:m});
   const survival=autonomousSurvivalStep(decomposed.state,{dt:h,environmentStress:1-m});
   s=strategyCompetitionStep(survival.state,{dt:h,maintenance:survival.maintenance,moisture:m,rate:.2*m,microbialGrowthRate:m,scaleBids:true}).state;
   if(regeneration)s=protectGrowth(s,s.plants.p.carbon-p.carbon);
   if(primary&&landGrazing){const g=grazeStep(s,{dt:localDt,temp:c.temp,wet:m>0,intakeCap,access});s=g.state;record('land',g);}
   if(primary&&landGrazing&&predators){const g=predatorStep(s,{dt:localDt,temp:c.temp,wet:m>0,intakeCap,interference});s=g.state;record('landPredator',g);}
   if(scavengers){const g=scavengerStep(s,{dt:localDt,temp:c.temp,wet:m>0,intakeCap});s=g.state;scavengerFood+=g.food*area;}
   oxygenConsumed+=(oxygenBefore-s.resources.oxygen)*area;
   check(s);
   }
   states[i]=s;
   tileTotal(i).forEach((v,j)=>{maxLocal[j]=Math.max(maxLocal[j],Math.abs(v-expected[i][j]));});
   if(scenario!=='fixed-cover')water.nodes[i]={...water.nodes[i],soilParams:{...water.nodes[i].soilParams,vegetationCover:cover(s)}};
  }
  if(aquatic){
   function react(s,kind,volume,temp,surface=0,light=0){
    let x=s;
   for(let sub=0;sub<aquaticSubsteps;sub++){
    const localDt=dt/aquaticSubsteps;
    const a=aquaticMetabolismStep(x,{dt:localDt,volume,area,temp,kind});
    for(const k of Object.keys(aqFlux[kind]))aqFlux[kind][k]+=a[k]*area;
    x=a.state;
    if(primary&&kind!=='ground'){
     const p=primaryStep(x,{dt:localDt,volume,area,surface,temp,light:dark?0:light,mixedDepth:photic?5:Infinity});
     x=p.state;record(kind,p);aqFlux[kind].consumed-=p.oxygen*area;
     if(waterGrazing){const g=grazeStep(x,{dt:localDt,temp,wet:volume>0,intakeCap,aquatic:true});x=g.state;record(kind,g);aqFlux[kind].consumed+=g.oxygen*area;}
     if(waterGrazing&&predators){const g=predatorStep(x,{dt:localDt,temp,wet:volume>0,intakeCap,interference});x=g.state;record(kind+'Predator',g);aqFlux[kind].consumed+=g.oxygen*area;}
    }
    }
    return x;
   }
   for(let i=0;i<25;i++){
    const v=water.nodes[i],c=forcing[i];
    for(const [kind,volume] of [['ground',v.ground],['lake',v.lake],['river',v.pending]])waters[i][kind]=react(waters[i][kind],kind,volume,c.temp,kind==='lake'?basinGeometry(v.lb,v.lake).area*1e6:kind==='river'?(photic?2e4:Math.min(2e4,volume)):0,c.light);
    if(riparian&&predators&&landGrazing&&waterGrazing){for(const [kind,volume] of [['lake',v.lake],['river',v.pending]]){const z=riparianTransfer(states[i],waters[i][kind],{dt,wet:volume>0});states[i]=z.land;waters[i][kind]=z.water;riparianFood+=z.food*area;oxygenConsumed+=z.oxygen*area;}}
    tileTotal(i).forEach((v,j)=>{maxLocal[j]=Math.max(maxLocal[j],Math.abs(v-expected[i][j]));});
   }
   sea=react(sea,'ocean',water.ocean,20,2e7,.8);
  }
  if(migration){
   const landLinks=edges.map(e=>[e.i,e.j]);
   const waterLinks=water.nodes.flatMap((v,i)=>v.downstream!==null&&v.downstream!==i&&v.pending>0&&water.nodes[v.downstream].pending>0?[[i,v.downstream]]:[]);
   const apply=(hab,links,guild,score,key)=>{const z=migrateGuild(hab,links,guild,score,dt);migrationFlux[key]+=z.moved*area;z.delta.forEach((q,i)=>{expected[i][0]+=q;expected[i][1]+=.1*q;expected[i][2]+=.01*q;});};
   const suitability=(food,body,wet)=>wet*food/(food+body+.001);
   apply(states,landLinks,'grazer',(s,i)=>suitability(s.plants.p.carbon,s.grazer.body,Math.min(1,water.nodes[i].soil.soil/100)),'herbivore');
   apply(states,landLinks,'predator',(s,i)=>suitability(s.grazer.body,s.predator.body,Math.min(1,water.nodes[i].soil.soil/100)),'carnivore');
   apply(waters.map(w=>w.river),waterLinks,'predator',(s,i)=>suitability(s.grazer.body,s.predator.body,Math.min(1,water.nodes[i].pending/20000)),'fish');
   states.forEach((s,i)=>tileTotal(i).forEach((v,j)=>{maxLocal[j]=Math.max(maxLocal[j],Math.abs(v-expected[i][j]));}));
  }
  if((step+1)%n===0)history.push({year:(step+1)/n,plant:states.reduce((a,s)=>a+plantC(s)*area,0),herbivore:states.reduce((a,s)=>a+(s.grazer?.body??0)*area,0),carnivore:states.reduce((a,s)=>a+(s.predator?.body??0)*area,0),fish:waters.reduce((a,w)=>a+((w.lake.predator?.body??0)+(w.river.predator?.body??0))*area,0),scavenger:states.reduce((a,s)=>a+(s.scavenger?.body??0)*area,0)});
  initialTotal.forEach((v,j)=>{maxGlobal[j]=Math.max(maxGlobal[j],Math.abs(states.reduce((a,s,i)=>a+tileTotal(i)[j]*area,0)+aqTotal(sea)[j]*area-v));});
  assert.ok(maxLocal.every(e=>e<1e-10));
  assert.ok(maxGlobal.every((e,j)=>e/initialTotal[j]<1e-10));
 }
 assert.ok(Math.abs(oxygenExchange-oxygenConsumed+states.reduce((a,s)=>a+(.003-s.resources.oxygen)*area,0))<1e-6);
 if(aquatic){
  const oxygen=waters.reduce((a,w)=>a+Object.values(w).reduce((b,h)=>b+h.resources.oxygen*area,0),sea.resources.oxygen*area);
  const net=Object.values(aqFlux).reduce((a,f)=>a+f.exchange-f.consumed,0);
  assert.ok(Math.abs(oxygen-net)<1e-7*Math.max(1,oxygen));
 }
 const tiles=states.map((s,i)=>({i,phyto:1000*(foodTotals(waters[i].lake)[0]+foodTotals(waters[i].river)[0]-(waters[i].lake.predator?.body??0)-(waters[i].river.predator?.body??0)-(waters[i].lake.grazer?.body??0)-(waters[i].river.grazer?.body??0)),landGrazer:1000*(s.grazer?.body??0),waterGrazer:1000*((waters[i].lake.grazer?.body??0)+(waters[i].river.grazer?.body??0)),group:labels[i],temp:forcing[i].temp,rain:rain[i]/years,moisture:sumMoist[i]/years,soil:water.nodes[i].soil.soil,plant:plantC(s)*1000,active:microbial(s,'active')*1000,dormant:microbial(s,'dormant')*1000,litter:s.deadC*1000,mineralN:(s.resources.ammonium+s.resources.nitrite+s.resources.nitrate)*1000,phosphate:s.resources.phosphate*1000,gross:gross[i]*1000/years,cover:cover(s),lake:water.nodes[i].lake,aquatic: Object.values(waters[i]).reduce((a,h)=>a+mobileTotals(h)[3]*1000,0),depth:basinGeometry(water.nodes[i].lb,water.nodes[i].lake).level-(water.nodes[i].base+2)}));
 const metrics=['rain','moisture','soil','plant','active','dormant','litter','mineralN','phosphate','gross','cover','lake','depth'];
 const groups=Object.fromEntries(names.map(label=>[label,Object.fromEntries(metrics.map(k=>[k,mean(tiles.filter(t=>t.group===label).map(t=>t[k]))]))]));
 return {migrationFlux,history,scavengerFood,riparianFood,n,scenario,mode,adaptive,years,capillary,returnSolutes,capillaryMobile,aquaticReactions:aquatic,aqFlux,foodFlux,seaFood:sea.phyto?{...sea.phyto,grazer:sea.grazer.body}:null,reactionSteps,transported,sea:aqTotal(sea).map(v=>v*area),aquatic:waters.reduce((a,w)=>a+Object.values(w).reduce((b,h)=>b+mobileTotals(h)[3]*area,0),0),ms:performance.now()-start,initialTotal,maxLocal,maxGlobal,waterError,oxygenExchange,oxygenConsumed,flux,groups,tiles};
}
const metrics=['moisture','soil','plant','active','dormant','litter','mineralN','phosphate','gross','cover','lake','depth'];
export const errors=(a,b)=>Object.fromEntries(metrics.map(k=>{
 const dif=b.tiles.map((t,i)=>Math.abs(t[k]-a.tiles[i][k]));
 const scale=Math.max(1e-12,...b.tiles.map(t=>Math.abs(t[k])));
 return [k,{maxAbs:Math.max(...dif),normalized:Math.max(...dif)/scale}];
}));
// Known-volume pulse: donor has 10 units water, 4 C + 2 N + 1 P and 1 microbial C.
// 25% water moved => 25% solutes / 2.5% microbial C with mobile=.1.
function pulse(){
 const e=()=>emptyHabitat(guildNames),soil=[e(),e()],waters=soil.map(()=>({ground:e(),lake:e(),river:e()}));
 const donor=waters[0].ground;Object.assign(donor.resources,{labileC:4,ammonium:2,phosphate:1});donor.guilds.decomposer.active=1;
 const trace={soilDrain:[],transfers:{lateral:[{u:0,v:1,q:2.5,donorWater:10}],arrivals:[],local:[],spills:[]}};
 const before=mobileTotals(donor);
 let z=advectNetwork(soil,waters,e(),trace,{mobile:.1});
 assert.equal(z.waters[1].ground.resources.labileC,1);
 assert.equal(z.waters[1].ground.guilds.decomposer.active,.025);
 for(let j=0;j<4;j++)assert.ok(Math.abs(mobileTotals(z.waters[0].ground)[j]+mobileTotals(z.waters[1].ground)[j]-before[j])<1e-12);
 trace.transfers.lateral=[{u:1,v:0,q:2.5,donorWater:2.5}];
 z=advectNetwork(soil,waters,z.ocean,trace,{mobile:0});
 assert.equal(waters[1].ground.resources.labileC,0);assert.equal(waters[1].ground.guilds.decomposer.active,.025);
 // A spill to ocean never returns via evaporation; dissolved inventory stays in sea.
 waters[1].lake.resources.nitrate=2;trace.transfers.lateral=[];
 trace.transfers.spills=[{from:1,to:null,source:'lake',target:'ocean',q:5,donorWater:10}];
 z=advectNetwork(soil,waters,z.ocean,trace,{mobile:.1});
 assert.equal(z.ocean.resources.nitrate,1);assert.equal(waters[1].lake.resources.nitrate,1);
 console.log(JSON.stringify({pulse:'passed'}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
pulse();
let mixedInitial,mixedReference,uniformReference,bothReference,independentReference;
for(const [scenario,mode] of cases){
 const runs=[192,768].map(n=>run(scenario,mode,n)),[a,b]=runs;
 if(scenario==='mixed'&&mode==='off')mixedReference=b;
 if(scenario==='uniform-climate'&&mode==='off')uniformReference=b;
 if(scenario==='mixed'&&mode==='both')bothReference=b;
 if(scenario==='independent-layout'&&mode==='both')independentReference=b;
 if(mixedInitial)assert.ok(b.initialTotal.every((v,j)=>Math.abs(v-mixedInitial[j])/Math.max(1,v)<1e-12));
 else mixedInitial=b.initialTotal;
 if(mode==='both')assert.ok(b.transported.lateral[3]>0&&b.transported.spill[3]>0);
 if(mode==='solute')assert.ok(Object.values(b.transported).every(v=>v[3]===0||Math.abs(v[3])<1e-8));
 const fine=errors(a,b);
 const resolutionGate=Object.fromEntries(Object.entries(fine).map(([k,v])=>[k,v.normalized<=.05]));
 console.log(JSON.stringify({scenario,mode,fine,resolutionGate,runtimes:runs.map(r=>r.ms),maxWater:Math.max(...runs.map(r=>r.waterError)),maxCNP:[0,1,2].map(j=>Math.max(...runs.map(r=>r.maxLocal[j]))),fin:b}));
}

// Same hydrological resolution, local extra reactions only near substrate limitation
// or warm climate. Compare with a 768/year synchronized reference, not exact truth.
for(const ref of [mixedReference,uniformReference,bothReference,independentReference]){
 const pilot=run(ref.scenario,ref.mode,192,true);
 const fine=errors(pilot,ref);
 console.log(JSON.stringify({pilot:ref.scenario,mode:ref.mode,fine,referenceSteps:ref.reactionSteps,reactionSteps:pilot.reactionSteps,ms:pilot.ms,maxWater:pilot.waterError,maxCNP:pilot.maxLocal}));
}
}
