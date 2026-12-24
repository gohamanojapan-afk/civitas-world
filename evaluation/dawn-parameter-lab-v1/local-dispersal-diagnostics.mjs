import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {initialLocal,localTotals,prepareLocalStepper} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {guilds} from '../../engine/src/models/dawn-lab-local-migration.mjs';
import {launchAdaptive,advanceAdaptive,plansFor,prediction} from '../../engine/src/models/dawn-lab-emergency-adaptive.mjs';
import {edgePlans,diffuseInstant,departureMass,matchDeparture} from '../../engine/src/models/dawn-lab-diffusion.mjs';
import {hazard} from '../../engine/src/models/dawn-lab-emergency-coupled.mjs';

const n=Number(process.env.RESOLUTION||384),dt=1/n,group=process.env.GROUP||'pair';
const budget=12000,start=performance.now();
assert.ok([384,768,1536].includes(n));
const base={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3,mineralHalfSaturation:.001};
const water=(y,i)=>{const w=Math.floor(y)%5===0&&i%n>=n/2?0:1;return [y<5?0:w,y<3?.5:w,w];};
// Same per-cohort summation order as transitTotals with a mutable accumulator,
// avoiding a fresh three-element array for each cohort on every step.
const all=(ts,p)=>{
 const a=[0,0,0];for(const q of p){a[0]=a[0]+q.body+q.reserve;a[1]+=.1*q.body;a[2]+=.01*q.body;}
 for(const s of ts){const z=localTotals(s);for(let k=0;k<3;k++)a[k]+=z[k];}return a;
};
const sum=(xs,f)=>xs.reduce((a,x)=>a+f(x),0);
const safe=(x)=>typeof x==='number'?Number.isFinite(x)&&x>=-1e-15:Object.values(x).every(safe);
const approx=(a,b,tol=1e-11)=>assert.ok(Math.abs(a-b)<=tol,JSON.stringify({a,b,tol}));
const warm=initialLocal(),warmStep=prepareLocalStepper(dt,[.2,.6],base);
for(let i=0;i<100*n;i++){warmStep(warm,Math.floor(i/n)%5===0&&i%n>=n/2?0:1);if(i%128===0&&performance.now()-start>budget)throw Error('warm budget');}

function make(ts,mode,D=.2,c=.05,options={}){
 const s={ts,mode,D,c,options,p:[],knowledge:{},log:{},diags:ts.map(()=>({})),alloc:{},edges:ts.slice(1).map((_,i)=>[i,i+1]),max:0,peak:0,peakHeap:0,reactions:0,cohortUpdates:0,decisions:0,switched:0,maxBidDiff:0,maxForecastError:0,observationCount:0,match:{}};
 s.initial=structuredClone(ts);s.before=all(ts,s.p);
 s.react=s.diags.map(diagnostic=>prepareLocalStepper(dt,[.2,.6],{...base,diagnostic,migrationFractions:s.alloc}));
 return s;
}
function planning(s,wet,y,i){
 if(s.mode==='M0')return {plans:s.ts.map(()=>({})),alloc:s.ts.map(()=>({}))};
 if(s.mode==='M3'){
  const opts={decay:1,explore:.01},z=plansFor(s.ts,wet,s.edges,s.knowledge,y,dt,{...opts,finePrediction:!!s.options.finePrediction});
  // Sample the alternate forecast on the same live snapshot and knowledge.
  if(i%Math.max(1,n/12)===0){
   const other=plansFor(s.ts,wet,s.edges,s.knowledge,y,dt,{...opts,finePrediction:!s.options.finePrediction});
   for(let j=0;j<s.ts.length;j++)for(const g of guilds){
    const a=z.plans[j][g],b=other.plans[j][g];s.decisions++;
    if(a?.j!==b?.j)s.switched++;
    s.maxBidDiff=Math.max(s.maxBidDiff,Math.abs((a?.bid??0)-(b?.bid??0)));
    for(const [u,v] of s.edges){
     const k=u===j?v:v===j?u:-1;if(k<0)continue;
     // Actual reserve ratios and current destination hazard, independent of
     // the planner's aged observation; upper-bound sample, not full error.
     const travel=.5+1.5*(1-(wet[j]+wet[k])/2),dest=hazard(s.ts[k],g,wet[k]);
     if(s.ts[j][g].body>0)s.maxForecastError=Math.max(s.maxForecastError,Math.abs(prediction(s.ts[j][g],travel,dest,dt)-prediction(s.ts[j][g],travel,dest,dt,.05,false)));
    }
   }
  }return z;
 }
 return edgePlans(s.ts,wet,s.edges,s.D,s.mode,s.c);
}
function react(s,wet,z){
 for(let j=0;j<s.ts.length;j++){
  for(const g of guilds)s.alloc[g]=z?.alloc[j][g]??0;
  s.react[j](s.ts[j],wet[j]);s.reactions++;
 }
}
function transport(s,wet,y,i,z){
 launchAdaptive(s.ts,s.p,z.plans,dt,s.log);
 s.cohortUpdates+=s.p.length;s.peak=Math.max(s.peak,s.p.length);
 advanceAdaptive(s.ts,s.p,dt,s.knowledge,wet,y,s.log,s.options);
 s.max=Math.max(s.max,...all(s.ts,s.p).map((x,k)=>Math.abs(x-s.before[k])));
 assert.ok(s.max<1e-11&&s.ts.every(t=>guilds.every(g=>t[g].body>=0&&t[g].reserve>=0)));
 if(i%128===0){s.peakHeap=Math.max(s.peakHeap,process.memoryUsage().heapUsed);assert.ok(s.ts.every(safe)&&s.p.every(safeString));}
 if(i+1===5*n){s.dry=s.ts.map(t=>guilds.map(g=>t[g].body));s.dryLog=structuredClone(s.log);}
}
function safeString(x){return Object.values(x).every(v=>typeof v==='string'||Number.isFinite(v)&&v>=-1e-15);}
function step(s,wet,y,i){const z=planning(s,wet,y,i);react(s,wet,z);transport(s,wet,y,i,z);}
function checkTime(t,forecast,states,i,warn){
 const elapsed=performance.now()-t;
 if(elapsed>1.5*forecast&&!warn){console.log(JSON.stringify({warning:group,n,i,elapsed,forecast}));warn=true;}
 if(elapsed>2*forecast||performance.now()-start>budget){
  console.error(JSON.stringify({group,n,i,elapsed,forecast,states:states.map(s=>({mode:s.mode,max:s.max,ts:s.ts,transit:s.p.length}))}));throw Error('budget');
 }return warn;
}
const logsFor=(s,g)=>Object.entries(s.log).filter(([k])=>k.endsWith(':'+g));
function summary(s,ms){
 assert.ok(s.ts.every(safe)&&s.p.every(safeString));
 const ledgers={};
 for(const g of guilds){
  const l=logsFor(s,g),L=k=>sum(l,([,v])=>v[k]??0),R=k=>sum(s.diags,d=>d[g+k]??0),T=k=>sum(s.p.filter(p=>p.g===g),p=>p[k]);
  const initial=sum(s.initial,t=>t[g].body),end=sum(s.ts,t=>t[g].body),predation=g==='grazer'?sum(s.diags,d=>d.predationBody??0):0;
  const b={initial,end,transit:T('body'),births:R('births'),deaths:R('deaths'),natural:R('naturalDeaths'),starvation:R('starvationDeaths'),need:R('need'),maintenance:R('maintenance'),intake:R('Intake'),migrationEnergy:R('migrationEnergy'),predation,depart:L('depart'),arrive:L('arrive'),bodyCost:L('bodyCost'),reserveCost:L('reserveCost'),bodyMetabolism:L('bodyMetabolism'),reserveMetabolism:L('reserveMetabolism'),dead:L('dead'),deadTravel:L('deadTravel'),deadStarvation:L('deadStarvation'),deadReserve:L('deadReserve'),reserveTransit:T('reserve')};
  b.residual=initial+b.births-b.deaths-predation-b.bodyCost-b.bodyMetabolism-b.dead-end-b.transit;
  b.transitBodyResidual=b.depart-b.arrive-b.bodyCost-b.bodyMetabolism-b.dead-b.transit;
  b.transitReserveResidual=L('departReserve')-L('arriveReserve')-b.reserveCost-b.reserveMetabolism-b.deadReserve-b.reserveTransit;
  approx(b.residual,0);approx(b.transitBodyResidual,0);approx(b.transitReserveResidual,0);approx(b.deaths,b.natural+b.starvation);approx(b.dead,b.deadTravel+b.deadStarvation);approx(R('energyResidual'),0);
  for(let j=0;j<s.ts.length;j++){
   const d=s.diags[j],incoming=sum(l.filter(([k])=>Number(k.split(':')[1])===j),([,v])=>v.arrive),outgoing=sum(l.filter(([k])=>Number(k.split(':')[0])===j),([,v])=>v.depart);
   approx(s.initial[j][g].body+(d[g+'births']??0)-(d[g+'deaths']??0)-(g==='grazer'?(d.predationBody??0):0)+incoming-outgoing,s.ts[j][g].body);
  }
  ledgers[g]=b;
 }
 return {mode:s.mode,D:s.D,c:s.c,options:s.options,n,group,dry:s.dry,end:s.ts.map(t=>guilds.map(g=>t[g].body)),predation:sum(s.diags,d=>d.predation??0),predatorCarrion:sum(s.diags,d=>d.predatorCarrion??0),ledgers,BC:s.dryLog?.['1:2:grazer']?.depart??0,CB:s.dryLog?.['2:1:grazer']?.depart??0,match:s.match,max:s.max,ms,peakCohorts:s.peak,peakHeap:s.peakHeap,reactions:s.reactions,cohortUpdates:s.cohortUpdates,decisions:s.decisions,switched:s.switched,maxBidDiff:s.maxBidDiff,maxForecastError:s.maxForecastError};
}
function run(s,length,forcing,forecast){
 const t=performance.now();let warn=false;
 assert.ok(t-start+forecast<=budget,'forecast admission budget');
 for(let i=0;i<length*n;i++){step(s,forcing(i/n,i),i/n,i);if(i%64===0)warn=checkTime(t,forecast,[s],i,warn);}
 checkTime(t,forecast,[s],length*n,warn);
 console.log(JSON.stringify(summary(s,performance.now()-t)));
}
const clones=(len=3)=>Array.from({length:len},()=>structuredClone(warm));

if(group==='pair'){
 // Exact graph Laplacian solution and edge-order invariance. Net and gross
 // body diffusion are identical only in the zero-cost instantaneous limit.
 for(const D of [.05,.2,1])for(const gross of [false,true]){
  let previous=Infinity;
  for(const k of [16,32,64]){
   const a=[1,3,1].map(body=>({grazer:{body,reserve:.1*body}})),b=structuredClone(a);
   for(let i=0;i<k;i++){diffuseInstant(a,[[0,1],[1,2]],D,1/k,'grazer',gross);diffuseInstant(b,[[2,1],[1,0]],D,1/k,'grazer',gross);}
   const exact=5/3+4/3*Math.exp(-3*D),err=Math.abs(a[1].grazer.body-exact);
   approx(sum(a,x=>x.grazer.body),5);approx(sum(a,x=>x.grazer.reserve),.5);
   a.forEach((x,i)=>{approx(x.grazer.body,b[i].grazer.body);approx(x.grazer.reserve,b[i].grazer.reserve);});
   assert.ok(err<previous);previous=err;
   console.log(JSON.stringify({test:'analytic',D,gross,k,error:err,exact}));
  }
 }
 // Equal density + unequal plant availability / equal habitat + unequal
 // grazer density. Move initial stocks rather than introduce them.
 for(const contrast of ['density','resource']){
  const initial=clones(2);
  if(contrast==='density'){for(const k of ['body','reserve']){const q=.5*initial[1].grazer[k];initial[1].grazer[k]-=q;initial[0].grazer[k]+=q;}}
  else for(const k of ['carbon','nitrogen','phosphorus']){const q=.5*initial[0].plants.p[k];initial[0].plants.p[k]-=q;initial[1].plants.p[k]+=q;}
  const net=edgePlans(initial,[1,1],[[0,1]],.2,'net'),resource=edgePlans(initial,[1,1],[[0,1]],.2,'resource'),gross=edgePlans(initial,[1,1],[[0,1]],.2,'gross');
  const q=z=>z.plans.map(p=>(p.grazer??[]).reduce((a,b)=>a+b.bid,0));
  const target=departureMass(initial,gross.plans,dt,'grazer');
  const matched=matchDeparture(initial,resource.plans,dt,{grazer:target,predator:0,scavenger:0});
  console.log(JSON.stringify({test:contrast,net:q(net),gross:q(gross),matchedResource:q(resource),matched:matched.grazer}));
  if(contrast==='density')assert.ok(q(net)[0]>0&&q(net)[1]===0);
  else assert.ok(q(net).every(x=>x===0)&&q(resource)[0]>0&&q(resource)[1]===0);
  for(const mode of ['M0','net','gross','resource']){const s=make(structuredClone(initial),mode);s.options.contrast=contrast;run(s,1,()=>[1,1],n===384?160:350);}
 }
}
if(group==='matched'||group==='common'){
 const a=make(clones(),'gross'),b=make(clones(),'resource'),t=performance.now(),forecast=n===384?3500:7500;
 let warn=false;
 assert.ok(t-start+forecast<=budget,'forecast admission budget');
 for(let i=0;i<15*n;i++){
  const y=i/n,wet=water(y,i);
  // No anticipatory reserve earmarking in either arm: both decide on the
  // same phase (post-reaction). The gross arm supplies actual target mass.
  react(a,wet);react(b,wet);
  const za=planning(a,wet,y,i),zb=planning(b,wet,y,i);
  const target=Object.fromEntries(guilds.map(g=>[g,departureMass(a.ts,za.plans,dt,g)]));
  const m=matchDeparture(b.ts,zb.plans,dt,target,1);
  // If the resource arm cannot realize the gross reference, the common
  // feasible experiment throttles the gross arm too. No direction invented.
  if(group==='common'){
   const achievable=Object.fromEntries(guilds.map(g=>[g,Math.min(target[g],m[g].planned)]));
   matchDeparture(a.ts,za.plans,dt,achievable,.2);
  }
  transport(a,wet,y,i,za);transport(b,wet,y,i,zb);
  for(const g of guilds){const v=b.match[g]??={target:0,planned:0,shortfall:0,limitedSteps:0};v.target+=m[g].target;v.planned+=m[g].planned;v.shortfall+=Math.max(0,m[g].target-m[g].planned);if(m[g].capacity+1e-14<m[g].target)v.limitedSteps++;}
  if(i%64===0)warn=checkTime(t,forecast,[a,b],i,warn);
 }
 checkTime(t,forecast,[a,b],15*n,warn);
 for(const s of [a,b]){s.options.matched=true;const z=summary(s,performance.now()-t);if(s===b)for(const g of guilds){approx(z.ledgers[g].depart,b.match[g].planned);approx(summary(a,0).ledgers[g].depart,b.match[g][group==='common'?'planned':'target'],1e-9);}console.log(JSON.stringify(z));}
}
if(group==='cost'){
 for(const [mode,c,options] of [['gross',.05,{}],['gross',0,{}],['gross',.05,{metabolicRate:0}],['gross',.05,{travelMultiplier:0}],['gross',0,{metabolicRate:0,travelMultiplier:0}],['M0',0,{}]]){
  // Cost controls split into independent jobs; same ecological coefficients.
  const index=options.metabolicRate===0?(options.travelMultiplier===0?4:2):options.travelMultiplier===0?3:mode==='M0'?5:c===0?1:0;
  if(!(process.env.ARM||'0').split(',').map(Number).includes(index))continue;
  run(make(clones(),mode,.2,c,options),15,water,n===384?2000:4000);
 }
}
if(group==='M3'){
 const options={finePrediction:process.env.ARM==='fine',synchronousObservations:process.env.ARM==='sync'};
 const forecast=n===1536?8000:n===768?5000:2500;
 run(make(clones(),'M3',0,.05,options),15,water,forecast);
}
console.log(JSON.stringify({group,n,totalMs:performance.now()-start,budget}));
