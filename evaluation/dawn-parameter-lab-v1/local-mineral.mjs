import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {initialLocal,localTotals,prepareLocalStepper} from '../../engine/src/models/dawn-lab-local-food.mjs';
const start=performance.now(),budget=12000,keys=['grazer','predator','scavenger'],base={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3};
for(const n of [384,768,1536]){
 for(const mode of ['legacy','exact','saturation']){
 let stock=0,uptake=0,supply=0,integral=0;const dt=1/n,G=.001,k=20;
 for(let i=0;i<2*n;i++){const old=stock;let q;
 if(mode==='exact'){stock=old*Math.exp(-k*dt)+G*(-Math.expm1(-k*dt))/k;q=old+G*dt-stock;}
 else{q=Math.min(stock,.01*dt*(mode==='saturation'?stock/(stock+.0005):1));stock+=G*dt-q;}
 uptake+=q;supply+=G*dt;integral+=stock*dt;assert.ok(stock>=0&&Math.abs(stock+uptake-supply)<1e-12);}
 console.log(JSON.stringify({single:mode,n,stock,uptake,supply,residence:integral/uptake}));
 }}
let rate=.04;
function run(n,years,initial,h,dry=0,perturb=0){
 const s=structuredClone(initial),total=localTotals(s),t=performance.now(),forecast=Math.max(200,rate*n*years*1.5),d={},step=prepareLocalStepper(1/n,[.2,.6],{...base,mineralHalfSaturation:h,diagnostic:d});let max=0,warn=false;const history=[];
 if(t-start+forecast>budget)throw Error('forecast exceeds remaining budget');
 if(perturb){for(const k of keys){const a=s[k],q=a.body*perturb,e=a.reserve*perturb;a.body+=q;a.reserve+=e;s.mineral[0]-=q+e;s.mineral[1]-=.1*q;s.mineral[2]-=.01*q;}assert.ok(s.mineral.every(x=>x>=0));}
 const initialMineral=s.mineral[0];
 for(let i=0;i<n*years;i++){step(s,i<dry*n?0:dry>0&&i<n?1:Math.floor(i/n)%5===0&&i%n>=n/2?0:1);max=Math.max(max,...localTotals(s).map((v,k)=>Math.abs(v-total[k])));assert.ok(max<1e-12&&s.mineral.every(x=>x>=-1e-14));if((i+1)%(n/12)===0)history.push(keys.map(k=>s[k].body).concat(s.mineral));
 const elapsed=performance.now()-t;if(elapsed>forecast*1.5&&!warn){warn=true;console.log(JSON.stringify({warning:n,years,elapsed,forecast}));}if(elapsed>forecast*2||performance.now()-start>budget){console.error(JSON.stringify({stop:{n,years,h,dry,perturb,i,max,s},elapsed,forecast,memory:process.memoryUsage()}));throw Error('budget');}}
 assert.ok(Math.abs(initialMineral+d.mineralSupply-d.mineralUptake-s.mineral[0])<1e-10);
 return {s,history,max,ms:performance.now()-t,forecast,uptake:d.mineralUptake,supply:d.mineralSupply};
}
const pilot=run(384,2,initialLocal(),.0001);rate=Math.max(.006,Math.min(.04,pilot.ms/768));
const residents={},warmRates=[];
for(const n of [384,768,1536])for(const h of [0,.001]){if(process.env.RESOLUTION&&h===0&&n!==Number(process.env.RESOLUTION))continue;const a=run(n,100,initialLocal(),h);console.log(JSON.stringify({resident:n,h,mineral:a.s.mineral,end:a.history.at(-1),uptake:a.uptake,supply:a.supply,max:a.max,ms:a.ms,forecast:a.forecast}));warmRates.push(a.ms/(n*100));rate=Math.max(.006,...warmRates)*1.2;if(h)residents[n]=a.s;}
rate=Math.max(...warmRates)*1.2;
const factor=Math.min(.02,...Object.values(residents).map(s=>{const d=[0,0,0];for(const k of keys){d[0]+=s[k].body+s[k].reserve;d[1]+=.1*s[k].body;d[2]+=.01*s[k].body;}return Math.min(...d.map((v,i)=>v?s.mineral[i]/v:1))*.99;}));
console.log(JSON.stringify({matchedIncrease:factor}));
const stressResolutions=process.env.RESOLUTION?[Number(process.env.RESOLUTION)]:[384,768,1536];
assert.ok(stressResolutions.every(n=>[384,768,1536].includes(n)));
for(const n of stressResolutions){
 const control=run(n,50,residents[n],.001);
 for(const dry of process.env.STRESS_GROUP==='early'?[0,.5,1]:process.env.STRESS_GROUP==='late'?[2,3,5]:[0,.5,1,2,3,5]){const a=run(n,50,residents[n],.001,dry,dry===0?factor:0);const end=a.history.at(-1),ref=control.history.at(-1),error=end.map((v,i)=>Math.abs(v-ref[i])/Math.max(1e-12,ref[i]));const diffs=a.history.map((v,i)=>Math.max(...v.map((x,j)=>Math.abs(x-control.history[i][j])/Math.max(1e-12,control.history[i][j]))));const recovery=Array.from({length:10},(_,i)=>i).find(i=>diffs.slice(i*60).every(x=>x<.05));console.log(JSON.stringify({recoveryYear:recovery===undefined?null:recovery*5,stress:n,dry,perturb:dry===0?factor:0,end,error,max:a.max,ms:a.ms,forecast:a.forecast}));}
}
console.log(JSON.stringify({totalMs:performance.now()-start,budget}));
