import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {initialLocal,localTotals,prepareLocalStepper} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {guilds,migrationAllocations,migrateLocal} from '../../engine/src/models/dawn-lab-local-migration.mjs';
import {transitTotals} from '../../engine/src/models/dawn-lab-emergency.mjs';
import {plan,launch,advanceCoupled} from '../../engine/src/models/dawn-lab-emergency-coupled.mjs';
const start=performance.now(),budget=12000,base={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3,mineralHalfSaturation:.001};
const total=(ts,p)=>ts.reduce((a,s)=>localTotals(s).map((x,k)=>x+a[k]),transitTotals(p));
const bodies=ts=>ts.map(s=>guilds.map(g=>s[g].body));
for(const n of [384,768]){
 const warm=initialLocal(),step=prepareLocalStepper(1/n,[.2,.6],base),t0=performance.now();
 for(let i=0;i<100*n;i++){step(warm,Math.floor(i/n)%5===0&&i%n>=n/2?0:1);if(performance.now()-start>budget)throw Error('warm budget');}
 const per=Math.max(.008,(performance.now()-t0)/(100*n));
 for(const count of [2,3])for(const arm of ['isolated','legacy','emergency']){
 const ts=Array.from({length:count},()=>structuredClone(warm)),p=[],knowledge={},alloc={},edges=Array.from({length:count-1},(_,i)=>[i,i+1]),react=prepareLocalStepper(1/n,[.2,.6],{...base,migrationFractions:alloc});
 const before=total(ts,p),t=performance.now(),forecast=Math.max(100,per*n*15*count*4);
 if(t-start+forecast>budget)throw Error('forecast budget');
 let max=0,departed=0,dead=0,arrived=0,metabolism=0,dryDepart=0,dryEnd,warn=false;
 for(let i=0;i<15*n;i++){
 const y=i/n,w=Math.floor(y)%5===0&&i%n>=n/2?0:1,wet=ts.map((_,j)=>j===0&&y<5?0:j===1&&count===3&&y<3?.5:w);
 const z=arm==='emergency'?plan(ts,wet,edges,knowledge):null,a=z?.alloc??(arm==='legacy'?migrationAllocations(ts,edges,wet):ts.map(()=>({})));
 for(let j=0;j<count;j++){for(const g of guilds)alloc[g]=a[j][g]??0;react(ts[j],wet[j]);}
 if(z){const q=launch(ts,p,z.plans,1/n);departed+=q;if(y<5)dryDepart+=q;const v=advanceCoupled(ts,p,1/n,knowledge,wet);dead+=v.dead;arrived+=v.arrived;metabolism+=v.metabolism;}
 if(arm==='legacy'){const q=migrateLocal(ts,edges,wet,1/n).reduce((a,b)=>a+b.body,0);departed+=q;arrived+=q;if(y<5)dryDepart+=q;}
 max=Math.max(max,...total(ts,p).map((x,k)=>Math.abs(x-before[k])));
 assert.ok(max<1e-11&&ts.every(s=>guilds.every(g=>s[g].body>=0&&s[g].reserve>=0)));
 if(i+1===5*n)dryEnd=bodies(ts);
 const elapsed=performance.now()-t;if(elapsed>forecast*1.5&&!warn){warn=true;console.log({warning:arm,n,count,elapsed,forecast});}
 if(elapsed>forecast*2||performance.now()-start>budget){console.error({arm,n,count,i,max,ts,transit:p.length,elapsed,forecast});throw Error('budget');}
 }
 if(arm==='emergency')assert.ok(departed>0&&dead>0&&arrived>0&&metabolism>0&&Object.keys(knowledge).length>0);
 console.log(JSON.stringify({n,count,arm,dryEnd,end:bodies(ts),departed,dryDepart,dead,arrived,metabolism,knowledge,transit:p.length,max,ms:performance.now()-t,forecast}));
 }
}
console.log(JSON.stringify({totalMs:performance.now()-start,budget}));
