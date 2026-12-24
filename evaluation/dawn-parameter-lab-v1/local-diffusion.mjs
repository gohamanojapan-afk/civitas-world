import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {initialLocal,localTotals,prepareLocalStepper} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {guilds} from '../../engine/src/models/dawn-lab-local-migration.mjs';
import {transitTotals} from '../../engine/src/models/dawn-lab-emergency.mjs';
import {launchAdaptive,advanceAdaptive,prediction,plansFor} from '../../engine/src/models/dawn-lab-emergency-adaptive.mjs';
import {edgePlans,diffuseInstant} from '../../engine/src/models/dawn-lab-diffusion.mjs';
const n=Number(process.env.RESOLUTION||384),dt=1/n,start=performance.now(),budget=12000;
let error=0;for(const reserve of [0,.01,.05,.08,.1,.2])for(const travel of [.5,1,2]){const a={body:1,reserve};error=Math.max(error,Math.abs(prediction(a,travel,.2,dt)-prediction(a,travel,.2,dt,.05,false)));}
console.log(JSON.stringify({n,predictionError:error}));
for(const gross of [false,true]){const ts=[1,3,1].map(body=>({grazer:{body,reserve:body*.1}}));diffuseInstant(ts,[[0,1],[1,2]],1,.1,'grazer',gross);assert.ok(Math.abs(ts[0].grazer.body-1.2)<1e-12&&Math.abs(ts[2].grazer.body-1.2)<1e-12&&Math.abs(ts[1].grazer.body-2.6)<1e-12);}
const pair=[initialLocal(),initialLocal()];pair[0].grazer.body*=2;
assert.ok(edgePlans(pair,[1,1],[[0,1]],1,'net').plans[0].grazer.length===1);
pair[0].grazer.body=pair[1].grazer.body;
assert.ok(!edgePlans(pair,[0,1],[[0,1]],1,'net').plans[0].grazer);
assert.ok(edgePlans(pair,[0,1],[[0,1]],1,'resource').plans[0].grazer.length===1);
assert.ok(edgePlans(pair,[1,1],[[0,1]],1,'gross').plans.every(p=>p.grazer.length===1));
const base={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3,mineralHalfSaturation:.001};
const warm=initialLocal(),step=prepareLocalStepper(dt,[.2,.6],base);
for(let i=0;i<100*n;i++){step(warm,Math.floor(i/n)%5===0&&i%n>=n/2?0:1);if(performance.now()-start>budget)throw Error('warm budget');}
const total=(ts,p)=>ts.reduce((a,s)=>localTotals(s).map((x,k)=>x+a[k]),transitTotals(p));
const diagnostic=[['gross',.2,.05,'normal'],['gross',.2,.05,'noAllocation'],['gross',.2,0,'noAllocation'],['gross',.2,0,'instant']];
const arms=process.env.GROUP==='diagnostic-a'?diagnostic.slice(0,2):process.env.GROUP==='diagnostic-b'?diagnostic.slice(2):process.env.GROUP==='diagnostic'?diagnostic:process.env.GROUP==='gross'?[['gross',.05],['gross',.2],['gross',1],['gross',.2,0]]:[['net',.05],['net',.2],['net',1],['resource',.2],['resource',1],['M3',0]];
for(const [mode,D,c=.05,variant='normal'] of arms){
 const ts=Array.from({length:3},()=>structuredClone(warm)),p=[],knowledge={},alloc={},logs={},diags=ts.map(()=>({})),edges=[[0,1],[1,2]],react=diags.map(diagnostic=>prepareLocalStepper(dt,[.2,.6],{...base,migrationFractions:alloc,diagnostic}));
 const before=total(ts,p),t=performance.now(),forecast=process.env.GROUP?.startsWith('diagnostic')?(n===384?1500:3500):(n===384?900:2300);
 if(t-start+forecast>budget)throw Error('forecast budget');
 let max=0,dry,flows,warn=false;
 for(let i=0;i<15*n;i++){
 const y=i/n,w=Math.floor(y)%5===0&&i%n>=n/2?0:1,wet=[y<5?0:w,y<3?.5:w,w];
 const z=mode==='M3'?plansFor(ts,wet,edges,knowledge,y,dt,{decay:1,explore:.01}):edgePlans(ts,wet,edges,D,mode,c);
 for(let j=0;j<3;j++){for(const g of guilds)alloc[g]=variant==='normal'?(z.alloc[j][g]??0):0;react[j](ts[j],wet[j]);}
 if(variant==='instant'){for(const g of guilds)diffuseInstant(ts,edges,D,dt,g,true);}else{launchAdaptive(ts,p,z.plans,dt,logs);advanceAdaptive(ts,p,dt,knowledge,wet,y,logs);}
 max=Math.max(max,...total(ts,p).map((x,k)=>Math.abs(x-before[k])));
 assert.ok(max<1e-11&&ts.every(s=>guilds.every(g=>s[g].body>=0&&s[g].reserve>=0)));
 if(i+1===5*n){dry=ts.map(s=>guilds.map(g=>s[g].body));flows=structuredClone(logs);}
 const elapsed=performance.now()-t;if(elapsed>forecast*1.5&&!warn){warn=true;console.log({warning:mode,n,elapsed,forecast});}
 if(elapsed>forecast*2||performance.now()-start>budget){console.error({mode,n,i,max,ts,transit:p.length});throw Error('budget');}
 }
 console.log(JSON.stringify({mode,D,c,variant,n,dry,end:ts.map(s=>guilds.map(g=>s[g].body)),flows,logs,diags,max,ms:performance.now()-t}));
}
console.log(JSON.stringify({totalMs:performance.now()-start,budget}));
