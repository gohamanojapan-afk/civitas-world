import assert from 'node:assert/strict';
import {initialLocal,localTotals,localStep,allocateCarrion,makeDecayCache,prepareLocalStepper} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {performance} from 'node:perf_hooks';
const predictionMs=3500,budgetMs=7000,start=performance.now();
let last=null,warning=false;
function guard(now=performance.now()){
 const elapsed=now-start;
 if(elapsed>predictionMs*1.5&&!warning){warning=true;console.error(JSON.stringify({warning:'budget warning',elapsed,last}));}
 if(elapsed>budgetMs){console.error(JSON.stringify({stop:'budget exceeded',elapsed,last,memory:process.memoryUsage()}));throw Error('local budget exceeded');}
}
function run(n,reduced,scenario,options={},years=2){
 const s=initialLocal(reduced),t=performance.now(),history=[];let max=0,stockIntegral=0;
 for(const key of ['grazer','predator','scavenger']){const a=s[key],f=options.initialFactors?.[key]??1,delta=a.body*(f-1),reserve=a.reserve*(f-1);a.body*=f;a.reserve*=f;s.mineral[0]-=delta+reserve;s.mineral[1]-=delta*.1;s.mineral[2]-=delta*.01;}
 const initial=localTotals(s),initialCarrion=s.carcass[0];
 const prepared=options.prepared?prepareLocalStepper(1/n,options.litterRates??[.2,.6],options):null;
 for(let i=0;i<years*n;i++){
  const wet=(scenario==='drought'&&i>=n/2&&i<n||scenario==='recurrent'&&Math.floor(i/n)%5===0&&i%n>=n/2)?0:1;
  if(prepared)prepared(s,wet);else localStep(s,1/n,wet,options.afterDrought?(i<n?{}:options.afterDrought):options);
  stockIntegral+=s.carcass[0]/n;
  const totals=localTotals(s);max=Math.max(max,...totals.map((v,k)=>Math.abs(v-initial[k])));
  assert.ok(max<1e-12);
  for(const v of [s.plants.p.carbon,s.plants.p.rootC,s.plants.p.seedC,s.plants.p.nitrogen,s.plants.p.phosphorus,...s.carcass,...s.litter.flat(),...s.mineral,...[s.grazer,s.predator,s.scavenger].flatMap(a=>[a.body,a.reserve])])assert.ok(Number.isFinite(v)&&v>=-1e-14);
  if((i+1)%(n/4)===0)history.push([s.plants.p.carbon,s.plants.p.rootC+s.plants.p.seedC,s.grazer.body,s.grazer.reserve,s.predator.body,s.scavenger.body,s.carcass[0],s.litter.reduce((a,b)=>a+b[0],0)]);
  last={n,reduced,scenario,step:i+1,max,state:s};guard();
 }
 return {history,max,stockIntegral,initialCarrion,state:s,ms:performance.now()-t,steps:years*n,litterEvaluations:years*n*s.litter.length};
}
const error=(a,b)=>Math.max(...a.flatMap((row,i)=>row.map((v,j)=>Math.abs(v-b[i][j])/Math.max(1e-8,Math.abs(b[i][j])))));
// Exercise the actual stop path with a synthetic elapsed time, without waiting.
const oldError=console.error;let diagnostic=[];try{console.error=x=>diagnostic.push(JSON.parse(x));assert.throws(()=>guard(start+budgetMs+1),/local budget exceeded/);}finally{console.error=oldError;warning=false;}
assert.ok(diagnostic.some(x=>x.stop==='budget exceeded'&&x.memory));
console.log(JSON.stringify({stopPath:'passed'}));
const scaledError=(a,b)=>a[0].map((_,j)=>{const scale=Math.max(1e-8,...b.map(row=>Math.abs(row[j])));return Math.max(...a.map((row,i)=>Math.abs(row[j]-b[i][j])/scale));});
for(const scenario of ['normal','drought']){
 const d=run(384,false,scenario),r=run(384,true,scenario),fine=run(768,true,scenario),coarse=run(96,true,scenario),control=run(384,true,scenario,{regeneration:false,reserveDays:0});
 const regenOff=run(384,true,scenario,{regeneration:false}),reserveOff=run(384,true,scenario,{reserveDays:0});
 const scaled=scaledError(r.history,fine.history);assert.ok(Math.max(...scaled)<.05);
 const equivalence=error(d.history,r.history);assert.ok(equivalence<1e-9);
 console.log(JSON.stringify({scenario,d,r,fine,coarse,control,equivalence,scaled,regenOff:regenOff.history.at(-1),reserveOff:reserveOff.history.at(-1),convergence: error(r.history,fine.history),coarseError:error(coarse.history,fine.history)}));
}
// Independent drought diagnostics and heterogeneous litter reduction.
for(const [arm,options] of [['baseline',{}],['predationOff',{predation:false}],['forageHalf',{forageRate:4}],['forageDouble',{forageRate:16}]]){
 const diagnostic={};const z=run(384,true,'drought',{...options,diagnostic});
 console.log(JSON.stringify({cause:arm,diagnostic,history:z.history,max:z.max,ms:z.ms}));
}
for(const scenario of ['normal','drought']){
 const detailed=run(384,false,scenario,{litterRates:[.2,.6]});
 const reduced=run(384,true,scenario,{litterRates:[.4]});
 const fine=run(768,false,scenario,{litterRates:[.2,.6]});
 const difference=scaledError(reduced.history,detailed.history),convergence=scaledError(detailed.history,fine.history);
 console.log(JSON.stringify({heterogeneous:scenario,difference,convergence,accepted:Math.max(...difference)<.05&&Math.max(...convergence)<.05,detailMs:detailed.ms,reducedMs:reduced.ms,max:Math.max(detailed.max,reduced.max,fine.max)}));
}
const base=run(384,true,'drought');
for(const [arm,opts] of [['off',{predation:false}],['escape',{escapeScale:.0003}],['refuge',{refugeFraction:.5}],['switch',{switchScale:2}]]){
 const diagnostic={},z=run(384,true,'drought',{afterDrought:{...opts,diagnostic}}),fine=run(768,true,'drought',{afterDrought:opts});
 assert.deepEqual(z.history.slice(0,4),base.history.slice(0,4));
 const convergence=Math.max(...scaledError(z.history,fine.history));assert.ok(convergence<.05);
 console.log(JSON.stringify({postDrought:arm,history:z.history,diagnostic,convergence,max:z.max,ms:z.ms}));
}
// Exact closed pulse and constant-input solutions; no ecosystem stepping.
const stock=(k,t,input)=>Math.exp(-k*t)+input*(-Math.expm1(-k*t))/k;
for(const input of [0,.1]){
 let max=0,rows=[];
 for(let t=0;t<=300;t+=.25){
  const d=.6*stock(.2,t,input)+.4*stock(.6,t,input),r=stock(.4,t,input),released=1+input*t-d,rr=1+input*t-r;
  assert.ok(d>=0&&r>=0&&released>=-1e-12&&rr>=-1e-12);
  for(const ratio of [1,.1,.01])assert.ok(Math.abs((d+released)*ratio-(1+input*t)*ratio)<1e-12);
  max=Math.max(max,Math.abs(d-r));
  if([1,5,10,100,300].includes(t))rows.push({t,d,r,relative:Math.abs(d-r)/d,released,rr});
 }
 console.log(JSON.stringify({analytic:input,maxInitialNormalized:max,rows}));
}
const timings=[[],[]];for(let i=0;i<8;i++){for(const reduced of (i%2?[true,false]:[false,true])){const z=run(384,reduced,'drought',{litterRates:reduced?[.4]:[.2,.6]});timings[+reduced].push(z.ms);}}
const median=a=>{a=[...a].sort((x,y)=>x-y);return (a[3]+a[4])/2;};
console.log(JSON.stringify({benchmark:timings,median:timings.map(median)}));
const combined={escapeScale:.0003,refugeFraction:.5,switchScale:2};
for(const [arm,opts] of [['base',{}],['escape',{escapeScale:.0003}],['refuge',{refugeFraction:.5}],['switch',{switchScale:2}],['combined',combined],['combinedNoCarrion',{...combined,carrionEnabled:false}],['baseNoCarrion',{carrionEnabled:false}]]){
 const diagnostic={},z=run(384,false,'drought',{...opts,diagnostic,litterRates:[.2,.6]}),fine=run(768,false,'drought',{...opts,litterRates:[.2,.6]});
 const convergence=Math.max(...scaledError(z.history,fine.history));assert.ok(convergence<.05);
 console.log(JSON.stringify({persistent:arm,history:z.history,diagnostic,convergence,max:z.max}));
}
const cache=n=>makeDecayCache(1/n,[.2,.6]);
const exactTimings=[[],[]];let exactMax=0;
for(let i=0;i<8;i++){let results=[];for(const fast of (i%2?[true,false]:[false,true])){
 const z=run(384,false,'drought',{litterRates:[.2,.6],...(fast?{decayCache:cache(384)}:{})});results[+fast]=z;exactTimings[+fast].push(z.ms);
 }exactMax=Math.max(exactMax,Math.max(...scaledError(results[0].history,results[1].history)));}
assert.ok(exactMax<1e-10);
const exactFine=run(768,false,'drought',{litterRates:[.2,.6],decayCache:cache(768)}),exactCoarse=run(384,false,'drought',{litterRates:[.2,.6],decayCache:cache(384)});
const exactConvergence=Math.max(...scaledError(exactCoarse.history,exactFine.history));assert.ok(exactConvergence<.05);
console.log(JSON.stringify({exactBenchmark:exactTimings,median:exactTimings.map(median),exactMax,exactConvergence,max:Math.max(exactFine.max,exactCoarse.max)}));
for(const stock of [0,1,10]){
 const a=allocateCarrion(stock,{predator:2,scavenger:3,microbe:4}),b=allocateCarrion(stock,{microbe:4,scavenger:3,predator:2});
 assert.deepEqual(a,b);assert.ok(Math.abs(Object.values(a).reduce((x,y)=>x+y,0)-Math.min(stock,9))<1e-12);
}
for(const [dt,wet,rates] of [[1/384,.3,[.2,.6]],[1/768,1,[.2,.6]],[1/384,1,[.3,.6]],[1/384,0,[.2,.6]]]){
 const a=initialLocal(),b=initialLocal();localStep(a,dt,wet,{litterRates:rates});localStep(b,dt,wet,{litterRates:rates,decayCache:cache(384)});assert.deepEqual(a,b);
}
const a=run(384,false,'drought',{...combined,carrionEnabled:false}),b=run(384,false,'drought',{...combined,switchScale:0,carrionEnabled:false});assert.deepEqual(a.history,b.history);
console.log(JSON.stringify({allocationOrder:'passed',cacheFallback:'passed',unavailableFood:'passed'}));
for(const stock of [0,1e-12,1e-7,.001]){
 const a=initialLocal(),b=initialLocal();a.carcass=b.carcass.map((_,i)=>stock*[1,.1,.01][i]);b.carcass=[...a.carcass];
 const initial=localTotals(a);localStep(a,1/384,1,combined);localStep(b,1/384,1,{...combined,reverseConsumers:true});
 const flat=s=>[...Object.values(s.plants.p),...Object.values(s.grazer),...Object.values(s.predator),...Object.values(s.scavenger),...s.carcass,...s.litter.flat(),...s.mineral];
 assert.ok(Math.max(...flat(a).map((v,i)=>Math.abs(v-flat(b)[i])))<1e-14);
 assert.ok(localTotals(a).every((v,i)=>Math.abs(v-initial[i])<1e-12));assert.ok(flat(a).every(v=>v>=-1e-14));
}
for(const priorityAllocation of [false,true])for(const legacyPreference of [false,true])for(const carrionEnabled of [false,true]){
 const z=run(384,false,'drought',{...combined,priorityAllocation,legacyPreference,carrionEnabled});
 console.log(JSON.stringify({factorial:{priorityAllocation,legacyPreference,carrionEnabled},end:z.history.at(-1),max:z.max}));
}
const prepTimes=[[],[]];for(let i=0;i<8;i++){let z=[];for(const prepared of (i%2?[true,false]:[false,true])){z[+prepared]=run(384,false,'drought',{litterRates:[.2,.6],prepared});prepTimes[+prepared].push(z[+prepared].ms);}assert.ok(Math.max(...scaledError(z[0].history,z[1].history))<1e-10);}
console.log(JSON.stringify({preparedMedian:prepTimes.map(median),orderScarcity:'passed'}));
const pilot=run(384,false,'drought',{...combined,litterRates:[.2,.6],prepared:true});
for(const years of [10,30]){
 const forecast=pilot.ms*years/2*3*1.5;
 console.log(JSON.stringify({longForecast:years,forecast,remaining:budgetMs-(performance.now()-start)}));
 if(forecast>budgetMs-(performance.now()-start)){console.log(JSON.stringify({longDeferred:years,reason:'forecast exceeds remaining budget'}));break;}
 const coarse=run(384,false,'drought',{...combined,litterRates:[.2,.6],prepared:true},years),fine=run(768,false,'drought',{...combined,litterRates:[.2,.6],prepared:true},years);
 const convergence=Math.max(...scaledError(coarse.history,fine.history));
 console.log(JSON.stringify({longYears:years,annual:coarse.history.filter((_,i)=>i%4===3),fineEnd:fine.history.at(-1),convergence,max:Math.max(coarse.max,fine.max),ms:coarse.ms+fine.ms}));
 if(convergence>=.05){console.log(JSON.stringify({longDeferred:years===10?30:null,reason:'convergence gate'}));break;}
}
// Constant source, finite linear removal: exact CNP reference versus step-end injection.
for(const n of [96,384,768,1536]){
 const dt=1/n,g=.001,k=20,initial=.002,years=2;
 let legacy=initial,exact=initial,instant=initial,flux=0,integral=0;
 for(let i=0;i<years*n;i++){legacy=Math.max(0,legacy-.01*dt)+g*dt;instant=instant*Math.exp(-k*dt)+g*dt;const next=exact*Math.exp(-k*dt)+g*(-Math.expm1(-k*dt))/k;const q=exact+g*dt-next;flux+=q;integral+=q/k;exact=next;}
 const ref=initial*Math.exp(-k*years)+g*(-Math.expm1(-k*years))/k;
 assert.ok(Math.abs(exact-ref)<1e-14);
 for(const ratio of [1,.1,.01])assert.ok(Math.abs((exact+flux-initial-g*years)*ratio)<1e-12);
 console.log(JSON.stringify({singleCarrion:n,legacy,instant,exact,flux,residence:integral/flux}));
}
const modified={...combined,litterRates:[.2,.6],prepared:true,carrionHalfSaturation:.0001};
function ledger(n,scenario,opts,years){
 const diagnostic={},z=run(n,false,scenario,{...opts,diagnostic},years);
 const consumed=(diagnostic.predatorCarrion??0)+(diagnostic.scavengerIntake??0)+(diagnostic.microbialCarrion??0),generated=diagnostic.carrionGenerated??0,end=z.history.at(-1)[6];
 assert.ok(Math.abs(z.initialCarrion+generated-consumed-end)<1e-12);
 return {...z,generated,consumed,residence:z.stockIntegral/consumed};
}
for(const half of [0,.0001]){
 const a=ledger(384,'drought',{...modified,carrionHalfSaturation:half},2),b=ledger(768,'drought',{...modified,carrionHalfSaturation:half},2),c=ledger(1536,'drought',{...modified,carrionHalfSaturation:half},2);
 console.log(JSON.stringify({carrionResolution:half,rows:[a,b,c].map(z=>({end:z.history.at(-1)[6],generated:z.generated,consumed:z.consumed,residence:z.residence,max:z.max,ms:z.ms}))}));
}
const newPilot=ledger(384,'drought',modified,2);
for(const [arm,scenario,initialFactors] of [['modified','drought',{}],['recurrent','recurrent',{}],['low','drought',{grazer:.25,predator:.25,scavenger:.25}],['high','drought',{grazer:4,predator:4,scavenger:4}]]){
 const forecast=newPilot.ms*15*3*1.5,remaining=budgetMs-(performance.now()-start);
 console.log(JSON.stringify({resilienceForecast:arm,forecast,remaining}));
 if(forecast>remaining){console.log(JSON.stringify({resilienceDeferred:arm}));break;}
 const a=ledger(384,scenario,{...modified,initialFactors},30),b=ledger(768,scenario,{...modified,initialFactors},30);
 console.log(JSON.stringify({resilience:arm,annual:a.history.filter((_,i)=>[3,7,19,39,79,119].includes(i)),fineEnd:b.history.at(-1),convergence:Math.max(...scaledError(a.history,b.history)),stockError:Math.abs(a.history.at(-1)[6]-b.history.at(-1)[6])/Math.max(1e-30,b.history.at(-1)[6]),fluxError:Math.abs(a.consumed-b.consumed)/b.consumed,residence:[a.residence,b.residence],max:Math.max(a.max,b.max),ms:a.ms+b.ms}));
}
// Independent scavenger controls and rare invasion into a resident-only community.
const arms=[['base',{}],['encounter',{scavengerHalfSaturation:.00001}],['maintenance',{scavengerMaintenance:.3}],['predatorCarrionOff',{carrionEnabled:false}],['microbeOff',{microbialCarrionRate:0}],['combined',{scavengerHalfSaturation:.00001,scavengerMaintenance:.3}]];
for(const [arm,opts] of arms){
 const forecast=newPilot.ms*15*3*1.5,remaining=budgetMs-(performance.now()-start);
 if(forecast>remaining){console.log(JSON.stringify({scavengerDeferred:arm,forecast,remaining}));break;}
 const d={},a=run(384,false,'drought',{...modified,...opts,diagnostic:d},30),b=run(768,false,'drought',{...modified,...opts},30);
 console.log(JSON.stringify({scavengerControl:arm,forecast,ms:a.ms+b.ms,end:a.history.at(-1),fineEnd:b.history.at(-1),convergence:Math.max(...scaledError(a.history,b.history)),max:Math.max(a.max,b.max),intakePerBodyYear:d.scavengerIntake/d.scavengerExposure,maintenanceCoverage:d.maintenance/d.scavengerNeed,birthRate:d.births/d.scavengerExposure,deathRate:d.deaths/d.scavengerExposure}));
}
for(const n of [384,768]){
 const resident=run(n,false,'drought',{...modified,initialFactors:{scavenger:0}},30);
 const initial=localTotals(resident.state);
 for(const [arm,opts] of arms){
  const s=structuredClone(resident.state),seed=1e-8,d={};s.scavenger.body=seed;s.mineral[0]-=seed;s.mineral[1]-=seed*.1;s.mineral[2]-=seed*.01;
  const step=prepareLocalStepper(1/n,[.2,.6],{...modified,...opts,diagnostic:d});let max=0;const t=performance.now();
  for(let i=0;i<n;i++){step(s,1);max=Math.max(max,...localTotals(s).map((v,k)=>Math.abs(v-initial[k])));assert.ok(max<1e-12);last={arm,n,step:i+1,max,state:s};guard();}
  console.log(JSON.stringify({invasion:arm,n,logGrowth:Math.log(s.scavenger.body/seed),end:s.scavenger.body,coverage:d.maintenance/d.scavengerNeed,max,ms:performance.now()-t}));
 }
 const cyc=run(n,false,'recurrent',modified,30);
 const phases=[0,1,2,3,4].map(j=>({phase:j+1,year20:cyc.history[4*(16+j)-1],year25:cyc.history[4*(21+j)-1],year30:cyc.history[4*(26+j)-1]}));
 console.log(JSON.stringify({phaseMatched:n,phases,max:cyc.max}));
}
console.log(JSON.stringify({predictionMs,budgetMs,actualMs:performance.now()-start,memory:process.memoryUsage()}));
