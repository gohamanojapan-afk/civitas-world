import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {boundHappiness,evaluatePhases1234,optimizeIndustryLuxury} from '../../engine/src/models/independent-settlement-v2.mjs';
const R=[[5.1,3.8,5.4],[4.8,2.4,5.9],[5,5.1,2.5],[3.8,3.5,5.7],[4.6,5.3,3.8]], k=100/3;
const sum=a=>a.reduce((a,b)=>a+b,0), round=x=>Number(x.toPrecision(11));
const modes=[['linear-product',false,false],['linear-geometric',false,true],['sat-product',true,false],['sat-geometric',true,true]];
const long=process.argv.includes('--long'), years=long?1000:100;
const start=performance.now(), budget=2000;
function allocate(y,N,S,r,cap,sat,forecast){
  const base=y.Lbase, W=y.U;
  const p=(i,l)=>sat?cap[i]*S*l/(k+S*l):r[i]*S*l;
  // Fixture convention: cap each requested labor at the full flexible pool when
  // a target is individually unattainable (applied equally to both functions).
  const need=base.map((l,i)=>{
    const target=forecast[i]-y.remaining[i];
    if(target<=p(i,l)||S===0)return 0;
    if(target>=p(i,l+W))return W;
    const required=sat?k*target/(S*(cap[i]-target)):target/(S*r[i]);
    return Math.max(0,Math.min(W,required-l));
  });
  const total=sum(need), scale=total>W?W/total:1;
  const e=need.map(x=>x*scale), left=Math.max(0,W-sum(e));
  const L=base.map((v,i)=>v+e[i]);
  let unassigned=0;
  if(S===0){unassigned=left;}
  else if(!sat){
    const o=optimizeIndustryLuxury(left,y.remaining[1]+p(1,L[1]),y.remaining[2]+p(2,L[2]),r[1]*S,r[2]*S);
    L[1]+=o.I;L[2]+=o.Q;unassigned=o.unassigned;
  } else if(left>0){
    // Since I/Q remaining stocks are zero in S5e, log(P) derivatives are
    // identical, strictly decreasing functions of labor, regardless of cap.
    // Equalize total I/Q labor within the feasible interval.
    const x=Math.max(0,Math.min(left,(left+L[2]-L[1])/2));
    L[1]+=x;L[2]+=left-x;
  }
  return {L,unassigned,P:L.map((x,i)=>p(i,x)),infeasible:forecast.some((d,i)=>d-y.remaining[i]>p(i,base[i]+W))};
}
function opening(r){return {N:18,K:18,S:1,R:r,V:[18,18,18]};}
function reference(r){const s=opening(r),y=evaluatePhases1234(s,{boundedHappiness:true,symmetricDemand:true});return allocate(y,s.N,s.S,r,null,false,[18.72,18.72,18.72]).L;}
let max={population:0,goods:0,labor:0,initial:0}, results=[];
for(const [mode,sat,geo] of modes){
  let clock=performance.now(), villages=[];
  for(let j=0;j<R.length;j++){
    const r=R[j], ref=reference(r), cap=r.map((v,i)=>v*(k+ref[i]));
    let s=opening(r), rows=[{year:0,N:18,S:1,V:s.V}], deaths=0, birthsTotal=0, infeasibleYears=0;
    for(let year=1;year<=years;year++){
      if(performance.now()-start>budget)throw Error('2s budget exceeded');
      if(s.N===0){rows.push({year,N:0,S:0,V:s.V.map(round),P:[0,0,0],extra:[0,0,0],unassigned:0,births:0,deaths:0});continue;}
      const y=evaluatePhases1234(s,{boundedHappiness:true,symmetricDemand:true});
      const H=y.f*(y.Knext/s.N)*(y.C[2]/s.N), Snext=geo?boundHappiness(Math.cbrt(H)):y.Snext;
      const d=s.N*(1-y.f)**2,b=.02*s.N*Snext,Nnext=s.N-d+b;
      const forecast=[0,0,0].map(()=>Nnext>0?1.04*s.N:0);
      let a=allocate(y,s.N,s.S,r,cap,sat,forecast);
      if(year===1){a={...a,L:ref,unassigned:0,P:ref.map((x,i)=>sat?cap[i]*x/(k+x):r[i]*x)};max.initial=Math.max(max.initial,...a.P.map((x,i)=>Math.abs(x-r[i]*ref[i])));}
      const V=y.remaining.map((x,i)=>x+a.P[i]);
      const e=a.L.map((v,i)=>Math.max(0,v-y.Lbase[i]));
      max.population=Math.max(max.population,Math.abs(Nnext-s.N+d-b)/Math.max(1,s.N));
      max.goods=Math.max(max.goods,...V.map((v,i)=>Math.abs(v+y.C[i]-s.V[i]-a.P[i])/Math.max(1,v,s.V[i],a.P[i])));
      max.labor=Math.max(max.labor,Math.abs(sum(a.L)+a.unassigned-s.N)/Math.max(1,s.N));
      assert.ok([Nnext,Snext,...V,...a.P,...e,a.unassigned].every(v=>Number.isFinite(v)&&v>=0)&&Snext<=2&&b<=.04*s.N+1e-10);
      assert.ok(a.L.every((v,i)=>v>=y.Lbase[i]-1e-10));
      if(sat)assert.ok(a.P.every((v,i)=>v<=cap[i]));
      if(a.infeasible)infeasibleYears++;
      deaths+=d;birthsTotal+=b;
      s={...s,N:Nnext,K:y.Knext,S:Nnext===0?0:Snext,V};
      rows.push({year,N:round(s.N),S:round(s.S),V:V.map(round),P:a.P.map(round),extra:e.map(round),extraPct:e.map(x=>round(100*x/y.U)),unassigned:round(a.unassigned),births:round(b),deaths:round(d)});
    }
    villages.push({name:'ABCDE'[j],R:r,referenceLabor:ref.map(round),cap:cap.map(round),deaths:round(deaths),births:round(birthsTotal),infeasibleYears,rows});
  }
  console.error(mode, (performance.now()-clock).toFixed(3)+' ms');
  results.push({mode,villages});
}
assert.ok(Object.values(max).every(x=>x<1e-10));
const residuals=Object.fromEntries(Object.entries(max).map(([k,v])=>[k,round(v)]));
if(!long)console.log(JSON.stringify({years,results,max:residuals}));
else {
  const samples=[0,10,25,50,75,100,200,300,400,500,600,700,800,900,1000];
  const range=(rows,k)=>[Math.min(...rows.map(r=>r[k])),Math.max(...rows.map(r=>r[k]))];
  const summary=results.map(m=>({mode:m.mode,villages:m.villages.map(v=>{
    const tail=v.rows.slice(-100);
    return {name:v.name,R:v.R,cap:v.cap,referenceLabor:v.referenceLabor,
      births:v.births,deaths:v.deaths,infeasibleYears:v.infeasibleYears,
      minimumN:Math.min(...v.rows.map(r=>r.N)),yearsBelowOne:v.rows.filter(r=>r.N<1).length,
      tail:{N:range(tail,'N'),S:range(tail,'S'),births:round(sum(tail.map(r=>r.births))),deaths:round(sum(tail.map(r=>r.deaths)))},
      samples:samples.map(y=>v.rows[y])};
  })}));
  console.log(JSON.stringify({years,results:summary,max:residuals}));
}

