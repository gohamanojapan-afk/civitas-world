import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {initialLocal,localTotals,prepareLocalStepper,implicitUptake} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {migrateLocal,guilds,migrationAllocations} from '../../engine/src/models/dawn-lab-local-migration.mjs';
import {consumerBudget} from '../../engine/src/models/dawn-lab-primary-food.mjs';
const a0={body:.001,reserve:0},offers=[{C:.00002,N:.000002,P:.0000002}],dt=.01;
const a=consumerBudget(a0,offers,{dt}),b=consumerBudget(a0,offers,{dt,migrationFraction:.5});
assert.ok(b.reserve>0&&b.births<a.births&&Math.abs(b.energyResidual)<1e-14);
console.log(JSON.stringify({allocation:{a,b}}));
const start=performance.now(),budget=12000;
const totals=ts=>ts.reduce((a,s)=>localTotals(s).map((x,k)=>x+a[k]),[0,0,0]);
const residual=(a,b)=>Math.max(...a.map((x,k)=>Math.abs(x-b[k])));
const body=ts=>ts.map(s=>guilds.map(g=>s[g].body));
const base={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3};
for(const n of [384,768,1536]){
 let m=0,u=0;const h=.0001,v=.01/n,G=.001/n;
 for(let i=0;i<2*n;i++){m+=G;const q=implicitUptake(m,v,h);assert.ok(Math.abs(q-v*(m-q)/(m-q+h))<1e-14);m-=q;u+=q;}
 assert.ok(Math.abs(m+u-.002)<1e-12);console.log(JSON.stringify({implicit:n,m,u}));
}
{
 const ts=[initialLocal(),initialLocal()];for(const g of guilds){const a=ts[1][g];ts[1].mineral[0]+=a.body+a.reserve;ts[1].mineral[1]+=.1*a.body;ts[1].mineral[2]+=.01*a.body;a.body=a.reserve=0;}
 const before=totals(ts),b=body(ts),f=migrateLocal(ts,[[0,1]],[0,1],1,{rate:1,cost:.02});
 assert.ok(f.some(x=>x.body>0)&&residual(before,totals(ts))<1e-12);
 for(const g of guilds){const k=guilds.indexOf(g);assert.ok(Math.abs(ts[0][g].body+ts[1][g].body-b[0][k])<1e-14);}
 assert.ok(ts.every(s=>guilds.every(g=>s[g].reserve>=0)));
 const clone=structuredClone(ts);assert.equal(migrateLocal(ts,[],[0,1],1).length,0);assert.deepEqual(ts,clone);
 console.log(JSON.stringify({twoTile:f,body:body(ts),residual:residual(before,totals(ts))}));
}
{
 const ts=[initialLocal(),initialLocal()];ts[0].scavenger.reserve=Number.MIN_VALUE;
 const before=totals(ts);migrateLocal(ts,[[0,1]],[0,1],1,{rate:1,cost:.02});
 assert.ok(ts[0].scavenger.reserve>=0&&residual(before,totals(ts))<1e-12);
}
let rate=.03;
function run(n,years,ts,arm,h=.001,implicit=false){
 ts=structuredClone(ts);const t=performance.now(),forecast=Math.max(20,rate*n*years*ts.length*1.5),before=totals(ts),d={},alloc={},step=prepareLocalStepper(1/n,[.2,.6],{...base,mineralHalfSaturation:h,implicitMineral:implicit,diagnostic:d,migrationFractions:alloc});
 if(t-start+forecast>budget)throw Error('forecast exceeds remaining budget');
 let max=0,warn=false,cost=0,flows={},history=[],min=body(ts),preDry=null;
 for(let i=0;i<n*years;i++){
 const y=i/n,w=Math.floor(y)%5===0&&i%n>=n/2?0:1;
 const wet=ts.map((_,j)=>arm==='resident'?w:j===0&&y<5?0:j===1&&y<5&&['blocked','climateOnly','allDry'].includes(arm)?0:j===2&&y<5&&arm==='allDry'?0:j===1&&y<3?.5:w);
 const edges=['resident','isolated','zeroIsolated'].includes(arm)?[]:['blocked','edgeOnly'].includes(arm)&&y<5?[[0,1]]:[[0,1],[1,2]];
 const allocations=edges.length?migrationAllocations(ts,edges,wet):ts.map(()=>({}));
 for(let j=0;j<ts.length;j++){for(const g of guilds)alloc[g]=allocations[j][g]??0;try{step(ts[j],wet[j]);}catch(e){console.error(JSON.stringify({reactionFailure:arm,n,i,j,state:ts[j],alloc}));throw e;}}
 for(const f of migrateLocal(ts,edges,wet,1/n,{rate:arm==='sink'?5:1,cost:.02})){cost+=f.cost;const k=[y<5?'dry':'recovery',f.i,f.j,f.g].join(':');flows[k]=(flows[k]??0)+f.body;}
 max=Math.max(max,residual(before,totals(ts)));assert.ok(max<1e-11&&ts.every(s=>guilds.every(g=>s[g].body>=-1e-14&&s[g].reserve>=-1e-14)));
 for(let j=0;j<ts.length;j++)for(let k=0;k<3;k++)min[j][k]=Math.min(min[j][k],ts[j][guilds[k]].body);
 if(i+1===5*n)preDry=body(ts);
 if((i+1)%n===0)history.push(body(ts));
 const elapsed=performance.now()-t;if(elapsed>forecast*1.5&&!warn){warn=true;console.log(JSON.stringify({warning:arm,elapsed,forecast}));}
 if(elapsed>forecast*2||performance.now()-start>budget){console.error(JSON.stringify({stop:arm,i,max,ts,elapsed,forecast,memory:process.memoryUsage()}));throw Error('budget');}
 }
 return {ts,ms:performance.now()-t,forecast,max,cost,flows,history,min,preDry,uptake:d.mineralUptake};
}
const pilot=run(384,2,[initialLocal()],'resident');rate=Math.max(.008,pilot.ms/768);
for(const n of [384,768,1536])for(const implicit of [false,true]){
 const a=run(n,30,[initialLocal()],'resident',.0001,implicit);
 console.log(JSON.stringify({mineral:n,implicit,stock:a.ts[0].mineral,uptake:a.uptake,max:a.max,ms:a.ms,forecast:a.forecast}));
 rate=Math.min(rate,Math.max(.008,a.ms/(n*30)*2));
}
for(const n of [384,768]){
 const a=run(n,100,[initialLocal()],'resident');rate=Math.max(.008,a.ms/(n*100)*2);
 const ts=Array.from({length:3},()=>structuredClone(a.ts[0]));
 for(const arm of ['connected','blocked','climateOnly','edgeOnly','zero','zeroIsolated']){
 const initial=structuredClone(ts);if(['zero','zeroIsolated'].includes(arm))for(const g of guilds){const a=initial[0][g];initial[0].mineral[0]+=a.body+a.reserve;initial[0].mineral[1]+=.1*a.body;initial[0].mineral[2]+=.01*a.body;a.body=a.reserve=0;}const z=run(n,30,initial,arm);if(arm==='zeroIsolated')assert.ok(z.ts[0]&&guilds.every(g=>z.ts[0][g].body===0));if(arm==='zero')assert.ok(guilds.every(g=>z.ts[0][g].body>0)&&z.preDry[0].every(v=>v===0));
 console.log(JSON.stringify({arm,n,end:body(z.ts),dryEnd:z.preDry,min:z.min,years:[5,6,10,20,30].map(y=>({y,body:z.history[y-1]})),flows:z.flows,cost:z.cost,max:z.max,ms:z.ms,forecast:z.forecast}));
 }
}
console.log(JSON.stringify({totalMs:performance.now()-start,budget}));
