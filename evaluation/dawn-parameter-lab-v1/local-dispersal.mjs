import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {initialLocal,localTotals,prepareLocalStepper} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {guilds} from '../../engine/src/models/dawn-lab-local-migration.mjs';
import {transitTotals} from '../../engine/src/models/dawn-lab-emergency.mjs';
import {launchAdaptive,advanceAdaptive} from '../../engine/src/models/dawn-lab-emergency-adaptive.mjs';
import {diffusePair,dispersalPlans} from '../../engine/src/models/dawn-lab-dispersal.mjs';
const n=Number(process.env.RESOLUTION||384),dt=1/n,start=performance.now(),budget=12000;
const a={body:3,reserve:.3},b={body:1,reserve:.1};for(let i=0;i<n;i++)diffusePair(a,b,1,dt);
assert.ok(Math.abs(a.body-(2+Math.exp(-2)))<1e-12&&Math.abs(a.reserve+b.reserve-.4)<1e-12);
const base={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3,mineralHalfSaturation:.001};
const warm=initialLocal(),step=prepareLocalStepper(dt,[.2,.6],base);
for(let i=0;i<100*n;i++){step(warm,Math.floor(i/n)%5===0&&i%n>=n/2?0:1);if(performance.now()-start>budget)throw Error('warm budget');}
const total=(ts,p)=>ts.reduce((a,s)=>localTotals(s).map((x,k)=>x+a[k]),transitTotals(p));
for(const mode of ['M0','M1','M2','M3','M4','M5']){
 const ts=Array.from({length:3},()=>structuredClone(warm)),p=[],knowledge={},alloc={},logs={},diag={},edges=[[0,1],[1,2]],react=prepareLocalStepper(dt,[.2,.6],{...base,migrationFractions:alloc,diagnostic:diag});
 const before=total(ts,p),t=performance.now(),forecast=n===384?900:1700;
 if(t-start+forecast>budget)throw Error('forecast budget');
 let max=0,dry,flows,warn=false;
 for(let i=0;i<15*n;i++){
 const y=i/n,w=Math.floor(y)%5===0&&i%n>=n/2?0:1,wet=[y<5?0:w,y<3?.5:w,w];
 const z=dispersalPlans(ts,wet,edges,knowledge,y,dt,mode);
 for(let j=0;j<3;j++){for(const g of guilds)alloc[g]=z.alloc[j][g]??0;react(ts[j],wet[j]);}
 launchAdaptive(ts,p,z.plans,dt,logs);advanceAdaptive(ts,p,dt,knowledge,wet,y,logs);
 max=Math.max(max,...total(ts,p).map((x,k)=>Math.abs(x-before[k])));
 assert.ok(max<1e-11&&ts.every(s=>guilds.every(g=>s[g].body>=0&&s[g].reserve>=0)));
 if(i+1===5*n){dry=ts.map(s=>guilds.map(g=>s[g].body));flows=structuredClone(logs);}
 const elapsed=performance.now()-t;if(elapsed>forecast*1.5&&!warn){warn=true;console.log({warning:mode,n,elapsed,forecast});}
 if(elapsed>forecast*2||performance.now()-start>budget){console.error({mode,n,i,max,ts,transit:p.length});throw Error('budget');}
 }
 console.log(JSON.stringify({mode,n,dry,end:ts.map(s=>guilds.map(g=>s[g].body)),flows,logs,diag,max,ms:performance.now()-t}));
}
console.log(JSON.stringify({totalMs:performance.now()-start,budget}));
