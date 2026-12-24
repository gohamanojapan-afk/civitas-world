import {guilds} from './dawn-lab-local-migration.mjs';
export function edgePlans(ts,wet,edges,D,mode,c=.05){
 const plans=ts.map(()=>({})),alloc=ts.map(()=>({}));
 const food=(s,g,w)=>g==='grazer'?8*w*s.plants.p.carbon/(s.plants.p.carbon+.001+s[g].body):g==='predator'?4*s.grazer.body/(s.grazer.body+.0001+s[g].body)+s.carcass[0]/(s.carcass[0]+.0001+s[g].body):2*s.carcass[0]/(s.carcass[0]+.00001+s[g].body);
 for(const [u,v] of edges)for(const [i,j] of [[u,v],[v,u]])for(const g of guilds){
 const a=ts[i][g].body;if(!a)continue;
 const weight=mode==='gross'?1:mode==='net'?Math.max(0,1-ts[j][g].body/a):Math.max(0,(food(ts[j],g,wet[j])-food(ts[i],g,wet[i]))/8);
 const bid=D*weight/2;if(!bid)continue;
 (plans[i][g]??=[]).push({j,bid,c,travel:.5+1.5*(1-(wet[i]+wet[j])/2)});
 }
 for(let i=0;i<ts.length;i++)for(const g of guilds)alloc[i][g]=.5*Math.min(1,(plans[i][g]??[]).reduce((s,z)=>s+z.bid,0));
 return {plans,alloc};
}
// Cost-free snapshot Euler control, bounded outgoing flux, equal area.
export function diffuseInstant(ts,edges,D,dt,g,gross=false){
 const delta=ts.map(()=>[0,0]),degree=ts.map(()=>0);
 for(const [i,j] of edges){degree[i]++;degree[j]++;}
 const h=Math.min(D*dt,1/Math.max(1,...degree));
 for(const [u,v] of edges)for(const [i,j] of [[u,v],[v,u]]){
 const a=ts[i][g],q=h*(gross?a.body:Math.max(0,a.body-ts[j][g].body)),e=a.body?a.reserve*q/a.body:0;
 delta[i][0]-=q;delta[j][0]+=q;delta[i][1]-=e;delta[j][1]+=e;
 }
 for(let i=0;i<ts.length;i++){ts[i][g].body+=delta[i][0];ts[i][g].reserve+=delta[i][1];}
}


// Expected structural carbon leaving under launchAdaptive's shared bounded
// donor hazard. For c<=.3, every departure can be funded by body/reserve.
export function departureMass(ts,plans,dt,g,scale=1){
 let q=0;
 for(let i=0;i<ts.length;i++){
  const arr=plans[i][g]??[],sum=arr.reduce((s,z)=>s+z.bid,0);
  q+=ts[i][g].body*(-Math.expm1(-2*sum*scale*dt));
 }
 return q;
}

// Experimental global intensity matching, NOT a proposed animal decision
// mechanism. Preserve directional weights; never create a missing direction.
// Each edge's hazard is capped at maxD (yr^-1); unattainable targets remain
// explicit shortfalls. Match structural C, not per-capita rate or reserves.
export function matchDeparture(ts,plans,dt,target,maxD=1){
 const result={};
 for(const g of guilds){
  let largest=0;
  for(const p of plans)for(const z of p[g]??[])largest=Math.max(largest,z.bid);
  let lo=0,hi=largest?maxD/(2*largest):0;
  const capacity=departureMass(ts,plans,dt,g,hi);
  // Bisection on a monotone sum of donor departures.
  if(target[g]>=capacity)lo=hi;
  else for(let k=0;k<26;k++){
   const mid=(lo+hi)/2;
   if(departureMass(ts,plans,dt,g,mid)<target[g])lo=mid;else hi=mid;
  }
  const scale=target[g]===0?0:(lo+hi)/2;
  for(const p of plans)for(const z of p[g]??[])z.bid*=scale;
  result[g]={target:target[g],capacity,planned:departureMass(ts,plans,dt,g)};
 }
 return result;
}
