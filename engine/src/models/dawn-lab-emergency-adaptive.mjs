import {guilds} from './dawn-lab-local-migration.mjs';
import {hazard} from './dawn-lab-emergency-coupled.mjs';
const duration=.1, cost=.05, prior=1;
export function estimate(obs,y,decay){return obs?prior+(obs.value-prior)*Math.exp(-decay*(y-obs.y)):prior;}
function metabolism(a,t,travel,metabolicRate=.5,starvationRate=2){
 const need=a.body*metabolicRate*t,e=Math.min(a.reserve,need),b=Math.min(a.body,need-e);
 a.reserve-=e;a.body-=b;
 const starvation=starvationRate*(need?b/need:0),h=travel+starvation,f=-Math.expm1(-h*t),d=a.body*f,r=a.reserve*f;
 a.body-=d;a.reserve-=r;return {e,b,d,r,deadStarvation:h?d*starvation/h:0,deadTravel:h?d*travel/h:0};
}
function funding(a,c){const e=Math.min(a.reserve,c*a.body),b=c*a.body-e;return {e,b};}
export function prediction(a,travel,destination,dt,c=cost,coarse=true){
 const p={body:1,reserve:a.reserve/Math.max(a.body,1e-300)},f=funding(p,c);
 if(f.b>.3)return 0;p.body-=f.b;p.reserve-=f.e;
 // Same transit update as actual cohorts, including the final partial step.
 // Aggregate forecast; actual transit retains fine steps. Validate against fine prediction.
 const h=Math.min(duration,coarse?Math.max(dt,.025):dt);for(let left=duration;left>1e-14;){const t=Math.min(h,left);metabolism(p,t,travel);left-=t;}
 return p.body*Math.exp(-destination*(1-duration));
}
export function plansFor(ts,wet,edges,knowledge,y,dt,{decay=0,oracle=false,cheap=false,explore=0,finePrediction=false}={}){
 const plans=ts.map(()=>({})),alloc=ts.map(()=>({}));
 for(let i=0;i<ts.length;i++)for(const g of guilds){
 const a=ts[i][g];if(!a.body)continue;const stay=Math.exp(-hazard(ts[i],g,wet[i]));let best=0;
 for(const [u,v] of edges){const j=u===i?v:v===i?u:-1;if(j<0)continue;
 const key=i+':'+j+':'+g,obs=knowledge[key],destination=oracle?hazard(ts[j],g,wet[j]):estimate(obs,y,decay),travel=.5+1.5*(1-(wet[i]+wet[j])/2),c=cheap?0:cost;
 const adv=prediction(a,travel,destination,dt,c,!finePrediction)-stay;
 const uncertainty=obs?1-Math.exp(-decay*(y-obs.y)):1;
 const bid=Math.max(0,adv)+explore*uncertainty;
 if(bid>best){best=bid;plans[i][g]={j,travel,c,bid};}
 }alloc[i][g]=.5*Math.min(1,best);
 }return {plans,alloc};
}
const ledger=(log,key)=>log[key]??=( {depart:0,departReserve:0,arrive:0,arriveReserve:0,dead:0,deadStarvation:0,deadTravel:0,bodyCost:0,reserveCost:0,bodyMetabolism:0,reserveMetabolism:0,deadReserve:0,originCarrion:0,destinationCarrion:0});
export function launchAdaptive(ts,p,plans,dt,log){
 for(let i=0;i<ts.length;i++)for(const g of guilds){const zs=plans[i][g];if(!zs)continue;const a=ts[i][g],initialBody=a.body,initialReserve=a.reserve,arr=Array.isArray(zs)?zs:[zs],sum=arr.reduce((s,z)=>s+z.bid,0);for(const z of arr){const f=sum?(-Math.expm1(-2*sum*dt))*z.bid/sum:0,body=Math.min(a.body,initialBody*f),reserve=Math.min(a.reserve,initialReserve*f);if(!body)continue;
 const q={i,j:z.j,g,body,reserve,remaining:duration,travel:z.travel},v=funding(q,z.c);if(v.b>.3*body)continue;
 a.body-=body;a.reserve-=reserve;q.body-=v.b;q.reserve-=v.e;
 const m=ts[i].mineral;m[0]+=v.e+v.b;m[1]+=.1*v.b;m[2]+=.01*v.b;
 const l=ledger(log,i+':'+z.j+':'+g);l.depart+=body;l.departReserve+=reserve;l.bodyCost+=v.b;l.reserveCost+=v.e;p.push(q);
 }}
}
export function advanceAdaptive(ts,p,dt,knowledge,wet,y,log,{metabolicRate=.5,starvationRate=2,travelMultiplier=1,synchronousObservations=false}={}){
 const observed=synchronousObservations?new Map():null;
 for(let k=p.length-1;k>=0;k--){const a=p[k],t=Math.min(dt,a.remaining),origin=a.remaining>.05,s=ts[origin?a.i:a.j],v=metabolism(a,t,a.travel*travelMultiplier,metabolicRate,starvationRate),key=a.i+':'+a.j+':'+a.g,l=ledger(log,key);
 s.mineral[0]+=v.e+v.b;s.mineral[1]+=.1*v.b;s.mineral[2]+=.01*v.b;s.carcass[0]+=v.d+v.r;s.carcass[1]+=.1*v.d;s.carcass[2]+=.01*v.d;
 l.dead+=v.d;l.deadStarvation+=v.deadStarvation;l.deadTravel+=v.deadTravel;l.deadReserve+=v.r;l.bodyMetabolism+=v.b;l.reserveMetabolism+=v.e;l[origin?'originCarrion':'destinationCarrion']+=v.d+v.r;
 a.remaining-=t;if(a.remaining<=1e-14){const z=ts[a.j][a.g];z.body+=a.body;z.reserve+=a.reserve;l.arrive+=a.body;l.arriveReserve+=a.reserve;if(a.body>0){if(observed)observed.set(key,[a.j,a.g]);else knowledge[key]={value:hazard(ts[a.j],a.g,wet[a.j]),y};}p.splice(k,1);}
 }
 if(observed)for(const [key,[j,g]] of observed)knowledge[key]={value:hazard(ts[j],g,wet[j]),y};
}

