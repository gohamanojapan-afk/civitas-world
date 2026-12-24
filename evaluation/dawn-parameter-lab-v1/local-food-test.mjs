import assert from 'node:assert/strict';
import {initialLocal,localTotals,localStep} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {performance} from 'node:perf_hooks';
const predictionMs=1000,budgetMs=2000,start=performance.now();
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
for(const scenario of ['normal','drought']){
 const d=run(384,false,scenario),r=run(384,true,scenario),fine=run(768,true,scenario),coarse=run(96,true,scenario),control=run(384,true,scenario,{regeneration:false,reserveDays:0});
 const equivalence=error(d.history,r.history);assert.ok(equivalence<1e-9);
 console.log(JSON.stringify({scenario,d,r,fine,coarse,control,equivalence,convergence: error(r.history,fine.history),coarseError:error(coarse.history,fine.history)}));
}
console.log(JSON.stringify({predictionMs,budgetMs,actualMs:performance.now()-start,memory:process.memoryUsage()}));
