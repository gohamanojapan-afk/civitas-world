import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {geometry} from './road-layer.mjs';
import {experiment} from './road-return.mjs';
const legacy=process.argv[2];
if(!legacy)throw Error('usage: node road-old-local-comparison.mjs LEGACY_CHECKOUT');
const {initialLocal,localTotals,prepareLocalStepper}=await import(pathToFileURL(resolve(legacy,'engine/src/models/dawn-lab-local-food.mjs')));
const n=1536, years=55, guilds=['grazer','predator','scavenger'];
const recurrent=t=>Math.floor(t)%5===0&&t%1>=.5?0:1;
const climate=(t,scenario,stress)=>stress&&t<5?0:scenario==='recurrent'?recurrent(t):1;
const opts={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3,mineralHalfSaturation:.001};
function advance(s,years,wet,record=false){
 const diagnostic={},step=prepareLocalStepper(1/n,[.2,.6],{...opts,diagnostic}),initial=localTotals(s),start=performance.now(),series=[];let max=0,warned=false;
 const snap=year=>series.push({year,plant:s.plants.p.carbon,root:s.plants.p.rootC,seed:s.plants.p.seedC,body:guilds.map(k=>s[k].body),reserve:guilds.map(k=>s[k].reserve),carrion:s.carcass[0],litter:s.litter.reduce((a,b)=>a+b[0],0),mineral:s.mineral[0],flux:{...diagnostic}});
 if(record)snap(0);
 for(let i=0;i<years*n;i++){
  step(s,wet(Math.floor(i/n)+(i%n)/n));
  max=Math.max(max,...localTotals(s).map((v,j)=>Math.abs(v-initial[j])));
  if(max>1e-12||[...Object.values(s.plants.p),...guilds.flatMap(k=>Object.values(s[k])),...s.carcass,...s.litter.flat(),...s.mineral].some(v=>!Number.isFinite(v)||v< -1e-12))throw Error('legacy conservation/nonnegative');
  if(record&&(i+1)%n===0)snap((i+1)/n);
  if(i%192===0){const ms=performance.now()-start;if(ms>3000&&!warned){warned=true;console.error(JSON.stringify({stage:'legacy',i,ms,max,heap:process.memoryUsage().heapUsed}));}if(ms>4000)throw Error('legacy budget');}
 }
 return {series,max,ms:performance.now()-start};
}
const warm=initialLocal(),warmInfo=advance(warm,100,recurrent);
const g=geometry(),cases=[];
for(const scenario of ['recurrent','wet'])for(const stress of [false,true]){
 const old=advance(structuredClone(warm),years,t=>climate(t,scenario,stress),true);
 const r=experiment(g,{local:0,years,dt:.125,waterAt:t=>10*climate(t,scenario,stress)});
 const road={max:r.max,ms:r.ms,series:r.series.map(({year,parents})=>{const p=parents[0];return {year,plant:p.plant[0],body:p.body,reserve:p.reserve,carrion:p.carrion[0],mineral:p.soil[0]};})};
 cases.push({scenario,stress,old,road});
}
for(const c of cases)for(const m of ['old','road'])if(c[m].series.length!==years+1)throw Error('missing annual records');
const historical=cases.find(c=>c.scenario==='recurrent'&&c.stress).old.series[50].body[0];
if(Math.abs(historical-6.50447473019396e-6)>1e-10)throw Error('historical calibration mismatch');
for(const climate of ['recurrent','wet']){
 const [a,b]=cases.filter(c=>c.scenario===climate);
 if(a.road.series.some((r,i)=>r.body.some((v,j)=>Math.abs(v-b.road.series[i].body[j])>1e-10)))throw Error('road animal divergence');
}
console.log(JSON.stringify({legacyRef:'f235336460f55201f69400eb6f48183752611117',years,warm:{years:100,dt:1/n,max:warmInfo.max,ms:warmInfo.ms},road:{dt:.125,local:0,waterWet:10,waterDry:0},cases},null,2));
