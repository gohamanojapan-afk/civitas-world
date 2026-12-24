import assert from 'node:assert/strict';
import {initialLocal,localTotals,localStep} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {performance} from 'node:perf_hooks';
const predictionMs=500,budgetMs=1000,start=performance.now();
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
  localStep(s,1/n,wet,options);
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
console.log(JSON.stringify({predictionMs,budgetMs,actualMs:performance.now()-start,memory:process.memoryUsage()}));
