import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {initialLocal,localTotals,prepareLocalStepper} from '../../engine/src/models/dawn-lab-local-food.mjs';
const start=performance.now(),budget=12000,keys=['grazer','predator','scavenger'],opts={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3};
const flat=s=>[...Object.values(s.plants.p),...keys.flatMap(k=>Object.values(s[k])),...s.carcass,...s.litter.flat(),...s.mineral];
const relative=(a,b)=>Math.max(...a.map((x,i)=>Math.abs(x-b[i])/Math.max(1e-12,Math.abs(b[i]))));
let rate=.03;
function run(n,years,initial,arm){
 const s=structuredClone(initial),total=localTotals(s),t=performance.now(),forecast=rate*n*years*1.5,step=prepareLocalStepper(1/n,[.2,.6],opts),history=[];let max=0,warn=false;
 if(t-start+forecast>budget)throw Error('forecast exceeds budget');
 for(let i=0;i<n*years;i++){
  const wet=arm==='dry'&&i<5*n?0:Math.floor(i/n)%5===0&&i%n>=n/2?0:1;
  step(s,wet);const values=flat(s);max=Math.max(max,...localTotals(s).map((v,k)=>Math.abs(v-total[k])));assert.ok(max<1e-12&&values.every(v=>Number.isFinite(v)&&v>=-1e-14));
  if((i+1)%(n/12)===0)history.push(values);
  const elapsed=performance.now()-t;if(elapsed>forecast*1.5&&!warn){warn=true;console.log(JSON.stringify({warning:arm,elapsed,forecast}));}
  if(elapsed>forecast*2||performance.now()-start>budget){console.error(JSON.stringify({stop:arm,i,max,s,elapsed,forecast,memory:process.memoryUsage()}));throw Error('budget');}
 }
 return {s,history,max,ms:performance.now()-t,forecast};
}
const pilot=run(384,2,initialLocal(),'pilot');rate=Math.max(.012,pilot.ms/768);
function perturb(s,arm){
 let factor=arm==='low'?.1:2;
 if(arm==='high'){const demand=[0,0,0];for(const k of keys){const a=s[k];demand[0]+=a.body+a.reserve;demand[1]+=.1*a.body;demand[2]+=.01*a.body;}factor=1+Math.min(1,...demand.map((v,i)=>v?Math.max(0,s.mineral[i])/v:1))*.999999;console.log(JSON.stringify({highRequested:2,highRealized:factor,mineral:s.mineral,demand}));}
 if(arm==='low'||arm==='high')for(const k of keys){const a=s[k],f=factor,d=a.body*(f-1),e=a.reserve*(f-1);a.body*=f;a.reserve*=f;s.mineral[0]-=d+e;s.mineral[1]-=.1*d;s.mineral[2]-=.01*d;}
 if(arm==='mortality')for(const k of keys){const a=s[k],q=.9*a.body,e=.9*a.reserve;a.body-=q;a.reserve-=e;s.carcass[0]+=q+e;s.carcass[1]+=.1*q;s.carcass[2]+=.01*q;}
 if(arm==='resource')for(const a of s.litter){for(let k=0;k<3;k++){const q=a[k]*.5;a[k]-=q;s.mineral[k]+=q;}}
 assert.ok(flat(s).every(v=>v>=-1e-14));
}
const results={};
for(const n of [384,768]){
 const resident=run(n,100,initialLocal(),'resident'),h=resident.history;
 console.log(JSON.stringify({resident:n,phaseDrift:Math.max(...h.slice(-60).map((v,i)=>relative(v,h[h.length-120+i]))),max:resident.max,ms:resident.ms,forecast:resident.forecast}));
 const control=run(n,50,resident.s,'control');results[n]={};
 for(const arm of ['control','dry','low','high','resource','mortality']){
  const s=structuredClone(resident.s),before=localTotals(s);perturb(s,arm);assert.ok(localTotals(s).every((v,k)=>Math.abs(v-before[k])<1e-12));
  const z=arm==='control'?control:run(n,50,s,arm),diff=z.history.map((v,i)=>relative(v,control.history[i]));
  const cycles=[5,10,20,30,40,50].map(y=>({year:y,maxDifference:Math.max(...diff.slice(y*12-60,y*12))}));
  const recovery=Array.from({length:10},(_,i)=>i).find(i=>diff.slice(i*60).every(x=>x<.05));
  results[n][arm]=flat(z.s);
  console.log(JSON.stringify({arm,n,cycles,recoveryYear:recovery===undefined?null:recovery*5,end:keys.map(k=>z.s[k].body),minimum:keys.map((k,i)=>Math.min(...z.history.map(v=>v[5+i*2]))),max:z.max,ms:z.ms,forecast:z.forecast}));
 }
}
for(const arm of Object.keys(results[384]))console.log(JSON.stringify({resolution:arm,error:relative(results[384][arm],results[768][arm])}));
// Isolated conceptual reaction: aerobic oxidation CH2O + O2 -> CO2 + H2O.
// Units mol/m², finite oxygen and water; microbial catalyst fixed, no biomass growth.
for(const n of [96,384,768]){
 const s={organic:1,oxygen:.4,co2:0,water:.2},initial=[1,2.4,1+.8+.2];
 const t=performance.now();for(let i=0;i<n;i++){const q=Math.min(s.organic,s.oxygen,s.organic*(-Math.expm1(-2*s.water/n)));s.organic-=q;s.oxygen-=q;s.co2+=q;s.water+=q;}
 const atoms=[s.organic+s.co2,2*(s.organic+s.water),s.organic+2*s.oxygen+2*s.co2+s.water];assert.ok(atoms.every((v,k)=>Math.abs(v-initial[k])<1e-12));console.log(JSON.stringify({reaction:n,s,atoms,ms:performance.now()-t}));
}
console.log(JSON.stringify({totalMs:performance.now()-start,budget}));
