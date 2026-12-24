import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {initialLocal,localTotals,prepareLocalStepper} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {guilds} from '../../engine/src/models/dawn-lab-local-migration.mjs';
import {transitTotals} from '../../engine/src/models/dawn-lab-emergency.mjs';
import {plansFor,launchAdaptive,advanceAdaptive,estimate,prediction} from '../../engine/src/models/dawn-lab-emergency-adaptive.mjs';
const start=performance.now(),budget=12000,base={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3,mineralHalfSaturation:.001};
assert.ok(estimate({value:2.2,y:0},10,1)<1.001);
assert.ok(prediction({body:1,reserve:.2},1,.2,1/384)>prediction({body:1,reserve:0},1,.2,1/384));
const total=(ts,p)=>ts.reduce((a,s)=>localTotals(s).map((x,k)=>x+a[k]),transitTotals(p));
for(const n of (process.env.RESOLUTION?[Number(process.env.RESOLUTION)]:[384,768])){
 const warm=initialLocal(),step=prepareLocalStepper(1/n,[.2,.6],base);
 for(let i=0;i<100*n;i++){step(warm,Math.floor(i/n)%5===0&&i%n>=n/2?0:1);if(performance.now()-start>budget)throw Error('warm budget');}
 for(const [count,arm,opt] of [[2,'aged',{decay:1,explore:.01}],[3,'fixed',{}],[3,'aged',{decay:1,explore:.01}],[3,'oracle',{oracle:true}],[3,'cheap',{decay:1,explore:.01,cheap:true}]]){
 const ts=Array.from({length:count},()=>structuredClone(warm)),p=[],knowledge={},alloc={},diag={},logs={},recovery={},edges=Array.from({length:count-1},(_,i)=>[i,i+1]),react=prepareLocalStepper(1/n,[.2,.6],{...base,migrationFractions:alloc,diagnostic:diag});
 const before=total(ts,p),t=performance.now(),forecast= n===384?650:1800;
 if(t-start+forecast>budget)throw Error('forecast budget');
 let max=0,warn=false;
 for(let i=0;i<15*n;i++){
 const y=i/n,w=Math.floor(y)%5===0&&i%n>=n/2?0:1,wet=ts.map((_,j)=>j===0&&y<5?0:j===1&&count===3&&y<3?.5:w);
 const z=plansFor(ts,wet,edges,knowledge,y,1/n,opt);
 for(let j=0;j<count;j++){for(const g of guilds)alloc[g]=z.alloc[j][g]??0;react(ts[j],wet[j]);}
 launchAdaptive(ts,p,z.plans,1/n,logs);advanceAdaptive(ts,p,1/n,knowledge,wet,y,logs);
 if(i+1===5*n)Object.assign(recovery,structuredClone(logs));
 max=Math.max(max,...total(ts,p).map((x,k)=>Math.abs(x-before[k])));
 assert.ok(max<1e-11&&ts.every(s=>guilds.every(g=>s[g].body>=0&&s[g].reserve>=0)));
 const elapsed=performance.now()-t;if(elapsed>forecast*1.5&&!warn){warn=true;console.log({warning:arm,n,count,elapsed,forecast});}
 if(elapsed>forecast*2||performance.now()-start>budget){console.error({arm,n,count,i,max,ts,transit:p.length,elapsed,forecast});throw Error('budget');}
 }
 for(const [key,l] of Object.entries(logs)){const remaining=p.filter(a=>a.i+':'+a.j+':'+a.g===key).reduce((s,a)=>s+a.body,0);assert.ok(Math.abs(l.depart-l.arrive-l.dead-l.bodyCost-l.bodyMetabolism-remaining)<1e-12);}
 console.log(JSON.stringify({n,count,arm,end:ts.map(s=>guilds.map(g=>s[g].body)),logs,recovery,diag,knowledge,max,ms:performance.now()-t,forecast}));
 }
}
console.log(JSON.stringify({totalMs:performance.now()-start,budget}));
