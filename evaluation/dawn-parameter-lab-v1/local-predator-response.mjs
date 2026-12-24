import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {initialLocal,localTotals,prepareLocalStepper} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {guilds} from '../../engine/src/models/dawn-lab-local-migration.mjs';
import {transitTotals} from '../../engine/src/models/dawn-lab-emergency.mjs';
import {launchAdaptive,advanceAdaptive,prediction,plansFor} from '../../engine/src/models/dawn-lab-emergency-adaptive.mjs';
import {edgePlans,diffuseInstant} from '../../engine/src/models/dawn-lab-diffusion.mjs';
const n=Number(process.env.RESOLUTION||384),dt=1/n,start=performance.now(),budget=12000;
const base={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3,mineralHalfSaturation:.001};
const warm=initialLocal(),step=prepareLocalStepper(dt,[.2,.6],base);
for(let i=0;i<100*n;i++)step(warm,Math.floor(i/n)%5===0&&i%n>=n/2?0:1);
const arms=[['base',{}],['rate',{predatorRate:8}],['refuge',{refugeFraction:0}],['competition',{predatorInterference:0}],['intake',{predatorIntake:4,predatorMaintenance:.35}],['maintenance',{predatorMaintenance:.5}],['birth',{predatorBirth:4}],['simple',{simplePredation:true}],['noCost',{}],['instant',{}]];
const [name,opts]=arms[Number(process.env.ARM||0)];
const ts=Array.from({length:3},()=>structuredClone(warm)),p=[],knowledge={},alloc={},logs={},diags=ts.map(()=>({})),edges=[[0,1],[1,2]],react=diags.map(diagnostic=>prepareLocalStepper(dt,[.2,.6],{...base,...opts,migrationFractions:alloc,diagnostic}));
const total=()=>ts.reduce((a,s)=>localTotals(s).map((x,k)=>x+a[k]),transitTotals(p)),before=total(),series=[];let max=0;const t=performance.now(),forecast=n===384?1500:4000;let warn=false;
for(let i=0;i<15*n;i++){
 const y=i/n,w=Math.floor(y)%5===0&&i%n>=n/2?0:1,wet=[y<5?0:w,y<3?.5:w,w],z=edgePlans(ts,wet,edges,.2,'gross',name==='noCost'?0:.05);
 for(let j=0;j<3;j++){for(const g of guilds)alloc[g]=name==='instant'?0:z.alloc[j][g]??0;react[j](ts[j],wet[j]);}
 if(name==='instant'){for(const g of guilds)diffuseInstant(ts,edges,.2,dt,g,true);}else{launchAdaptive(ts,p,z.plans,dt,logs);advanceAdaptive(ts,p,dt,knowledge,wet,y,logs);}
 max=Math.max(max,...total().map((x,k)=>Math.abs(x-before[k])));assert.ok(max<1e-11&&ts.every(s=>guilds.every(g=>s[g].body>=0&&s[g].reserve>=0)));
 if((i+1)%n===0)series.push({year:(i+1)/n,stocks:ts.map(s=>guilds.map(g=>s[g].body)),B:{...diags[1]}});
 const elapsed=performance.now()-t;if(elapsed>forecast*1.5&&!warn){warn=true;console.log({warning:name,elapsed});}if(elapsed>forecast*2||performance.now()-start>budget){console.error({name,i,max,series});throw Error('budget');}
}
console.log(JSON.stringify({name,n,series,logs,diags,max,ms:performance.now()-start}));
