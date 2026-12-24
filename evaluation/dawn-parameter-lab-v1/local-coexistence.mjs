import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {initialLocal,localTotals,prepareLocalStepper} from '../../engine/src/models/dawn-lab-local-food.mjs';
const keys=['grazer','predator','scavenger'],base={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001};
const start=performance.now(),budget=12000;let last,stepMs;
function transfer(s,key,body){const a=s[key],d=body-a.body;s.mineral[0]-=d-a.reserve;s.mineral[1]-=.1*d;s.mineral[2]-=.01*d;s[key]={body,reserve:0};}
function run(n,years,opts,missing=null,seedState=null,recurrent=false){
 const s=seedState?structuredClone(seedState):initialLocal(),initial=localTotals(s),t=performance.now(),forecast=stepMs?stepMs*n*years*1.5:100;
 if(missing)transfer(s,missing,0);
 const step=prepareLocalStepper(1/n,[.2,.6],opts),history=[];let max=0,warn=false;
 if(t-start+forecast>budget)throw Error('forecast exceeds remaining budget');
 for(let i=0;i<n*years;i++){
  step(s,recurrent&&Math.floor(i/n)%5===0&&i%n>=n/2?0:1);
  max=Math.max(max,...localTotals(s).map((v,k)=>Math.abs(v-initial[k])));
  assert.ok(max<1e-12);assert.ok([...Object.values(s.plants.p),...s.mineral,...s.carcass,...s.litter.flat(),...keys.flatMap(k=>Object.values(s[k]))].every(v=>Number.isFinite(v)&&v>=-1e-14));
  if((i+1)%n===0)history.push(keys.map(k=>s[k].body).concat(s.carcass[0]));
  const elapsed=performance.now()-t;
  if(elapsed>forecast*1.5&&!warn){warn=true;console.log(JSON.stringify({warning:elapsed,forecast,step:i+1}));}
  if(elapsed>forecast*2||performance.now()-start>budget){last={n,years,missing,step:i+1,max,s};console.error(JSON.stringify({stop:last,elapsed,forecast,memory:process.memoryUsage()}));throw Error('stage budget');}
 }
 return {s,history,max,ms:performance.now()-t,forecast};
}
const pilot=run(384,2,base);stepMs=pilot.ms/768;
function evaluate(h,m,n=384){
 const opts={...base,scavengerHalfSaturation:h,scavengerMaintenance:m},a=run(n,30,opts),resident=run(n,30,opts,'scavenger');
 const seed=1e-8;transfer(resident.s,'scavenger',seed);
 const b=run(n,1,opts,null,resident.s);
 const drift=Math.max(...a.history.at(-1).slice(0,3).map((v,i)=>Math.abs(v-a.history[24][i])/Math.max(v,1e-12)));
 const row={h,m,n,end:a.history.at(-1),drift,lambda:Math.log(b.s.scavenger.body/seed),max:Math.max(a.max,resident.max,b.max),ms:a.ms+resident.ms+b.ms};
 console.log(JSON.stringify({grid:row}));return row;
}
const rows=[];
for(const h of [1e-5,3e-5,1e-4])for(const m of [.3,.5,.7])rows.push(evaluate(h,m));
for(const h of [1e-5,3e-5,1e-4]){const a=rows.filter(r=>r.h===h);for(let i=1;i<a.length;i++)if(a[i-1].lambda*a[i].lambda<0)rows.push(evaluate(h,(a[i-1].m+a[i].m)/2));}
const fine=evaluate(1e-5,.3,768),coarse=rows[0];console.log(JSON.stringify({convergence:coarse.end.map((v,i)=>Math.abs(v-fine.end[i])/Math.max(fine.end[i],1e-12)),lambdaDifference:Math.abs(coarse.lambda-fine.lambda)}));
for(const n of [384,768]){
 const opts={...base,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3};
 for(const key of keys){const a=run(n,30,opts,key),seed=1e-8;const before=a.history.at(-1);transfer(a.s,key,seed);const b=run(n,1,opts,null,a.s);console.log(JSON.stringify({reciprocal:key,n,before,lambda:Math.log(b.s[key].body/seed),max:Math.max(a.max,b.max)}));}
 const a=run(n,30,opts,null,null,true);console.log(JSON.stringify({cycle:n,previous:a.history.slice(20,25),last:a.history.slice(25),max:a.max,ms:a.ms,forecast:a.forecast}));
}
// Refine the observed boundary and check longer periodic trajectories.
for(const m of [.525,.55,.575]){const a=evaluate(3e-5,m,384),b=evaluate(3e-5,m,768);console.log(JSON.stringify({boundary:m,lambda:[a.lambda,b.lambda],end:[a.end,b.end]}));}
for(const n of [384,768]){
 const opts={...base,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3};
 const a=run(n,100,opts,null,null,true);
 const cycles=[30,50,75,100].map(y=>({year:y,values:a.history.slice(y-5,y),relative:a.history.slice(y-5,y).map((v,i)=>v.map((x,j)=>Math.abs(x-a.history[y-10+i][j])/Math.max(x,1e-12)))}));
 console.log(JSON.stringify({extendedCycle:n,cycles,max:a.max,ms:a.ms,forecast:a.forecast}));
}
console.log(JSON.stringify({totalMs:performance.now()-start,budget,pilotMs:pilot.ms}));
