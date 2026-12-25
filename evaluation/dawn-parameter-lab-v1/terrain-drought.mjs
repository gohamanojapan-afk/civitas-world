import assert from 'node:assert/strict';
import {initialLocal,localTotals,prepareLocalStepper} from '../../engine/src/models/dawn-lab-local-food.mjs';
const n=384,dt=1/n,years=15,mode=process.env.TERRAIN_MODE||'terrain',start=performance.now();
assert.ok(['none','flat','terrain','memory'].includes(mode));
const elevation=[600,300,100,700,500,250,90,800,600,350,150,80,650,450,180,70,500,200,60],river=[2,6,10,14,17],guilds=['grazer','predator','scavenger'];
const base={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3,mineralHalfSaturation:.001};
const step=prepareLocalStepper(dt,[.2,.6],base),warm=initialLocal();
for(let i=0;i<100*n;i++){step(warm,Math.floor(i/n)%5===0&&i%n>=n/2?0:1);if(performance.now()-start>12000)throw Error('warm budget');}
const ts=elevation.map(()=>structuredClone(warm)),edges=[];
const hex=[];for(let r=-2;r<=2;r++)for(let q=-2;q<=2;q++)if(Math.abs(q+r)<=2)hex.push({q,r});
const dry=hex.flatMap(({q,r},i)=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))<=1?[i]:[]);
assert.equal(dry.length,7);
assert.equal(hex.length,19);const index=new Map(hex.map(({q,r},i)=>[`${q},${r}`,i]));
for(let i=0;i<hex.length;i++){const {q,r}=hex[i];for(const [dq,dr] of [[1,0],[0,1],[-1,1]]){const j=index.get(`${q+dq},${r+dr}`);if(j!==undefined)for(const [u,v] of [[i,j],[j,i]])edges.push({u,v,m:0,flow:[0,0,0]});}}
assert.equal(edges.length,84);
const totals=()=>ts.reduce((a,s)=>localTotals(s).map((x,j)=>a[j]+x/19),[0,0,0]),before=totals(),series=[];let max=0,warn=false;
function snapshot(year){series.push({year,tiles:ts.map(s=>[s.plants.p.carbon,...guilds.map(g=>s[g].body)]),edges:edges.map(e=>[e.u,e.v,e.m,...e.flow])});for(const e of edges)e.flow.fill(0);}
snapshot(0);
const t=performance.now(),forecast=500+19*n*years*.015;
for(let i=0;i<n*years;i++){
 const wet=ts.map((_,j)=>i<5*n&&dry.includes(j)?0:1),scores=ts.map((s,j)=>[wet[j]*s.plants.p.carbon/(s.plants.p.carbon+.001),s.grazer.body/(s.grazer.body+.0001)+s.carcass[0]/(s.carcass[0]+.0001),s.carcass[0]/(s.carcass[0]+.00001)]);
 const out=ts.map(()=>[0,0,0]),moves=[];
 if(mode!=='none')for(const e of edges){const {u,v}=e,terrain=mode!=='flat',along=river.includes(u)&&river.includes(v),cost=terrain?1+Math.max(0,elevation[v]-elevation[u])/300+(along?0:.4):1,weight=(mode==='memory'?1+e.m:1)/cost;for(let k=0;k<3;k++){const g=guilds[k],d=scores[v][k]-scores[u][k],q=95.22/100*dt*weight*Math.max(0,ts[u][g].body*Math.exp(2*d)-ts[v][g].body*Math.exp(-2*d));if(q>0){moves.push({e,k,q,cost});out[u][k]+=q;}}}
 const delta=ts.map(()=>guilds.map(()=>[0,0])),used=new Map();
 for(const {e,k,q:raw,cost} of moves){const {u,v}=e,g=guilds[k],a=ts[u][g],q=raw*Math.min(1,a.body/out[u][k]),reserve=a.body?a.reserve*q/a.body:0,fee=q*.0025*cost,c=Math.min(reserve,fee),b=Math.min(q,fee-c);delta[u][k][0]-=q;delta[u][k][1]-=reserve;delta[v][k][0]+=q-b;delta[v][k][1]+=reserve-c;ts[u].mineral[0]+=c+b;ts[u].mineral[1]+=.1*b;ts[u].mineral[2]+=.01*b;e.flow[k]+=q-b;used.set(e,(used.get(e)||0)+q);}
 for(const e of edges)if(mode==='memory')e.m=e.m*Math.exp(-dt/5)+(used.get(e)||0)/.001;
 for(let j=0;j<19;j++){for(let k=0;k<3;k++){ts[j][guilds[k]].body+=delta[j][k][0];ts[j][guilds[k]].reserve+=delta[j][k][1];}step(ts[j],wet[j]);}
 max=Math.max(max,...totals().map((x,j)=>Math.abs(x-before[j])));assert.ok(max<1e-11&&ts.every(s=>guilds.every(g=>s[g].body>=0&&s[g].reserve>=0)));
 if((i+1)%n===0)snapshot((i+1)/n);
 const elapsed=performance.now()-t;if(elapsed>forecast*1.5&&!warn){warn=true;console.log({warning:elapsed,forecast});}if(elapsed>forecast*2||performance.now()-start>12000){console.error({i,max,series});throw Error('budget');}
}
console.log(JSON.stringify({mode,n,hex,centerSpacingKm:10,elevation,dry,river,series,max,ms:performance.now()-start}));
