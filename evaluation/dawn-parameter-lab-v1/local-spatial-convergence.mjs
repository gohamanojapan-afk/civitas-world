import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {initialLocal,localTotals,prepareLocalStepper} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {boundaryMove} from '../../engine/src/models/dawn-lab-boundary-movement.mjs';
const n=Number(process.env.RESOLUTION||384),dt=1/n,start=performance.now(),side=69,D=952.2,mode=Number(process.env.MODE||0),eco=process.env.ECO==='1',physicalCost=process.env.PHYSICAL==='1';
const base={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3,mineralHalfSaturation:.001};
const step=prepareLocalStepper(dt,[.2,.6],base),warm=initialLocal();
if(eco)for(let i=0;i<100*n;i++){step(warm,Math.floor(i/n)%5===0&&i%n>=n/2?0:1);if(performance.now()-start>12000)throw Error('warm budget');}
const results=[];
for(const k of [1,2,4,8]){
 const width=side/k,ts=Array.from({length:k*k},()=>structuredClone(warm)),edges=[];
 const sinc=Math.sin(Math.PI/(2*k))/(Math.PI/(2*k));
 const basis=ts.map((_,i)=>sinc*Math.cos(Math.PI*(i%k+.5)/k));
 for(let i=0;i<ts.length;i++){if(i%k<k-1)edges.push([i,i+1]);if(i+k<ts.length)edges.push([i,i+k]);const q=warm.grazer.body*.4*basis[i];ts[i].grazer.body+=q;ts[i].mineral[0]-=q;ts[i].mineral[1]-=.1*q;ts[i].mineral[2]-=.01*q;}
 const avg=()=>ts.reduce((a,s)=>localTotals(s).map((x,j)=>a[j]+x/ts.length),[0,0,0]),before=avg(),initial=ts.map(s=>s.grazer.body),log={cost:0,depart:0},series=[];let max=0;
 assert.ok(4*D*dt/(width*width)<=1);
 for(let i=0;i<n;i++){const z=boundaryMove(ts,edges,dt,{width,D,mode,integrated:true,physicalCost});for(const key in log)log[key]+=z[key]/ts.length;if(eco)for(const s of ts)step(s,1);max=Math.max(max,...avg().map((x,j)=>Math.abs(x-before[j])));assert.ok(max<1e-11&&ts.every(s=>['grazer','predator','scavenger'].every(g=>s[g].body>=0&&s[g].reserve>=0)));if(performance.now()-start>12000)throw Error('budget');}
 const mean=ts.reduce((a,s)=>a+s.grazer.body/ts.length,0),amplitude=ts.reduce((a,s,i)=>a+(s.grazer.body-mean)*basis[i],0)/(basis.reduce((a,b)=>a+b*b,0)||1);
 const expected=warm.grazer.body*.4*Math.exp(-D*Math.PI**2/side**2);
 const error=k>1&&!eco&&mode===0?Math.abs(amplitude-expected)/expected:null;
 results.push({k,mean,amplitude,expected,error,log,max,stocks:ts.map(s=>[s.grazer.body,s.predator.body,s.scavenger.body])});
}
if(!eco&&mode===0){assert.ok(results[2].error<results[1].error&&results[3].error<results[2].error);}
console.log(JSON.stringify({n,mode,eco,physicalCost,results,ms:performance.now()-start}));
