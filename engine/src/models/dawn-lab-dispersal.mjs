import {guilds} from './dawn-lab-local-migration.mjs';
import {hazard} from './dawn-lab-emergency-coupled.mjs';
import {prediction,plansFor} from './dawn-lab-emergency-adaptive.mjs';
// Equal area, net gradient. Exact two-cell cost-free diffusion.
export function diffusePair(a,b,D,dt){
 const f=-Math.expm1(-2*D*dt)/2;
 const q=(a.body-b.body)*f,src=q>=0?a:b,dst=q>=0?b:a,m=Math.abs(q),e=src.body?src.reserve*m/src.body:0;
 src.body-=m;dst.body+=m;src.reserve-=e;dst.reserve+=e;return q;
}
function food(s,g,w){
 const a=s[g];return g==='grazer'?8*w*s.plants.p.carbon/(s.plants.p.carbon+.001+a.body):g==='predator'?4*s.grazer.body/(s.grazer.body+.0001+a.body)+s.carcass[0]/(s.carcass[0]+.0001+a.body):2*s.carcass[0]/(s.carcass[0]+.00001+a.body);
}
function growth(s,g,w){const need=g==='scavenger'?.6:1.4;return Math.max(0,Math.min(2,food(s,g,w))-need)-hazard(s,g,w);}
export function dispersalPlans(ts,wet,edges,knowledge,y,dt,mode){
 if(mode==='M3')return plansFor(ts,wet,edges,knowledge,y,dt,{decay:1,explore:.01});
 const plans=ts.map(()=>({})),alloc=ts.map(()=>({}));
 if(mode==='M0')return {plans,alloc};
 for(let i=0;i<ts.length;i++)for(const g of guilds){
 const a=ts[i][g];if(!a.body)continue;let best=0;
 for(const [u,v] of edges){const j=u===i?v:v===i?u:-1;if(j<0)continue;
 const travel=.5+1.5*(1-(wet[i]+wet[j])/2),diff=Math.max(0,1-ts[j][g].body/a.body);
 const resource=Math.max(0,(food(ts[j],g,wet[j])-food(ts[i],g,wet[i]))/8);
 const fitness=mode==='M4'||mode==='M5'?Math.max(0,prediction(a,travel,0,dt)*Math.exp(.9*growth(ts[j],g,wet[j]))-Math.exp(growth(ts[i],g,wet[i]))):0;
 const bid=Math.min(1,mode==='M1'?diff:mode==='M2'?resource:mode==='M4'?fitness:.5*(diff+fitness));
 if(bid>best){best=bid;plans[i][g]={j,travel,c:.05,bid};}
 }alloc[i][g]=.5*best;
 }return {plans,alloc};
}
