import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {initialLocal,localTotals} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {depart,advance,transitTotals} from '../../engine/src/models/dawn-lab-emergency.mjs';
const start=performance.now(),budget=12000;
const total=(ts,p)=>ts.reduce((a,s)=>localTotals(s).map((x,k)=>x+a[k]),transitTotals(p));
for(const n of [384,768,1536])for(const arm of ['stay','escape','danger','unknown','corridor']){
 const ts=Array.from({length:arm==='corridor'?3:2},()=>initialLocal()),p=[];
 for(const s of ts){s.grazer.body=.001;s.grazer.reserve=0;}
 const before=total(ts,p),t=performance.now(),forecast=500;
 let departed=0,dead=0,arrived=0,max=0,warn=false;
 for(let i=0;i<n;i++){
 const z={stay:arm==='stay'?.1:5,travel:arm==='danger'?100:2,destination:.2,known:arm!=='unknown',prior:1,duration:.1};
 departed+=depart(ts,p,0,1,'grazer',1/n,z);
 if(arm==='corridor')departed+=depart(ts,p,1,2,'grazer',1/n,{...z,stay:3});
 const a=advance(ts,p,1/n);dead+=a.dead;arrived+=a.arrived;
 if(i===0)assert.equal(arrived,0);
 max=Math.max(max,...total(ts,p).map((x,k)=>Math.abs(x-before[k])));
 assert.ok(max<1e-12&&ts.every(s=>s.grazer.body>=0&&s.grazer.reserve>=0));
 const elapsed=performance.now()-t;
 if(elapsed>forecast*1.5&&!warn){warn=true;console.log({warning:arm,n,elapsed});}
 if(elapsed>forecast*2||performance.now()-start>budget){console.error({arm,n,i,ts,transit:p.length,max});throw Error('budget');}
 }
 if(['stay','danger'].includes(arm))assert.equal(departed,0);else assert.ok(departed>0&&dead>0&&arrived>0);
 console.log(JSON.stringify({n,arm,departed,dead,arrived,transit:transitTotals(p),body:ts.map(s=>s.grazer.body),max,ms:performance.now()-t}));
}
console.log(JSON.stringify({totalMs:performance.now()-start,budget}));
