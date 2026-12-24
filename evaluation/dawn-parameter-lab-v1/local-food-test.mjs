import assert from 'node:assert/strict';
import {initialLocal,localTotals,localStep,allocateCarrion,makeDecayCache} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {performance} from 'node:perf_hooks';
const predictionMs=750,budgetMs=1500,start=performance.now();
let last=null,warning=false;
function guard(now=performance.now()){
 const elapsed=now-start;
 if(elapsed>predictionMs*1.5&&!warning){warning=true;console.error(JSON.stringify({warning:'budget warning',elapsed,last}));}
 if(elapsed>budgetMs){console.error(JSON.stringify({stop:'budget exceeded',elapsed,last,memory:process.memoryUsage()}));throw Error('local budget exceeded');}
}
function run(n,reduced,scenario,options={}){
 const s=initialLocal(reduced),initial=localTotals(s),t=performance.now(),history=[];let max=0;
 for(let i=0;i<2*n;i++){
  const wet=scenario==='drought'&&i>=n/2&&i<n?0:1;
  localStep(s,1/n,wet,options.afterDrought?(i<n?{}:options.afterDrought):options);
  const totals=localTotals(s);max=Math.max(max,...totals.map((v,k)=>Math.abs(v-initial[k])));
  assert.ok(max<1e-12);
  for(const v of [s.plants.p.carbon,s.plants.p.rootC,s.plants.p.seedC,s.plants.p.nitrogen,s.plants.p.phosphorus,...s.carcass,...s.litter.flat(),...s.mineral,...[s.grazer,s.predator,s.scavenger].flatMap(a=>[a.body,a.reserve])])assert.ok(Number.isFinite(v)&&v>=-1e-14);
  if((i+1)%(n/4)===0)history.push([s.plants.p.carbon,s.plants.p.rootC+s.plants.p.seedC,s.grazer.body,s.grazer.reserve,s.predator.body,s.scavenger.body,s.carcass[0],s.litter.reduce((a,b)=>a+b[0],0)]);
  last={n,reduced,scenario,step:i+1,max,state:s};guard();
 }
 return {history,max,ms:performance.now()-t,steps:2*n,litterEvaluations:2*n*s.litter.length};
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
console.log(JSON.stringify({predictionMs,budgetMs,actualMs:performance.now()-start,memory:process.memoryUsage()}));
