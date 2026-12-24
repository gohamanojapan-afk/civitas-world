import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {initialLocal,localTotals,prepareLocalStepper} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {boundaryMove,boundaryDistance} from '../../engine/src/models/dawn-lab-boundary-movement.mjs';
const n=Number(process.env.RESOLUTION||384),dt=1/n,start=performance.now(),budget=12000,mode=Number(process.env.MODE||0);
const base={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3,mineralHalfSaturation:.001};
const warm=initialLocal(),step=prepareLocalStepper(dt,[.2,.6],base);
for(let i=0;i<100*n;i++){step(warm,Math.floor(i/n)%5===0&&i%n>=n/2?0:1);if(performance.now()-start>budget)throw Error('warm budget');}
const ts=Array.from({length:3},()=>structuredClone(warm)),edges=[[0,1],[1,2]],total=()=>ts.reduce((a,s)=>localTotals(s).map((x,k)=>x+a[k]),[0,0,0]),before=total(),series=[],log={depart:0,cost:0,hunt:0,predatorDepart:0};let max=0;const offers={offer:0},diag={},react=prepareLocalStepper(dt,[.2,.6],{...base,boundaryHunt:offers,diagnostic:diag});let encounterOffer=0;
const t=performance.now(),forecast=n===384?1000:2000;let warned=false;
for(let i=0;i<15*n;i++){const y=i/n,w=Math.floor(y)%5===0&&i%n>=n/2?0:1,wet=[y<5?0:w,y<3?.5:w,w];const z=boundaryMove(ts,edges,dt,{mode,integrated:true});for(let j=0;j<3;j++){offers.offer=z.offers[j];encounterOffer+=offers.offer;react(ts[j],wet[j]);}for(const k in log)log[k]+=z[k];max=Math.max(max,...total().map((x,k)=>Math.abs(x-before[k])));assert.ok(max<1e-11&&ts.every(s=>['grazer','predator','scavenger'].every(g=>s[g].body>=0&&s[g].reserve>=0)));if((i+1)%n===0)series.push({year:(i+1)/n,stocks:ts.map(s=>[s.grazer.body,s.predator.body,s.scavenger.body])});const elapsed=performance.now()-t;if(elapsed>forecast*1.5&&!warned){warned=true;console.log({warning:mode,elapsed});}if(elapsed>forecast*2||performance.now()-start>budget){console.error({mode,i,max,series});throw Error('budget');}}
console.log(JSON.stringify({mode,n,series,log,encounterOffer,diag,max,ms:performance.now()-start,distance:boundaryDistance(69,10)}));
