import {guilds} from './dawn-lab-local-migration.mjs';
import {survivalChoice,depart} from './dawn-lab-emergency.mjs';
// Prospective food intake approximation; actual maintenance measured by local reaction separately.
export function hazard(s,g,wet){
 const a=s[g],need=g==='scavenger'?.6:1.4;
 const food=g==='grazer'?8*wet*s.plants.p.carbon/(s.plants.p.carbon+.001):g==='predator'?4*s.grazer.body/(s.grazer.body+.0001+a.body)+s.carcass[0]/(s.carcass[0]+.0001):2*s.carcass[0]/(s.carcass[0]+.00001);
 const deficit=Math.max(0,1-(Math.min(2,food)+a.reserve/Math.max(a.body,1e-300)/.1)/need);
 return .2+2*deficit;
}
export function plan(tiles,wet,edges,knowledge){
 const plans=tiles.map(()=>({})),alloc=tiles.map(()=>({}));
 for(let i=0;i<tiles.length;i++)for(const g of guilds){
 const stay=hazard(tiles[i],g,wet[i]);let best=0;
 for(const [u,v] of edges){const j=u===i?v:v===i?u:-1;if(j<0)continue;
 const key=i+':'+j+':'+g,destination=knowledge[key]??1,travel=.5+1.5*(1-(wet[i]+wet[j])/2);
 const adv=survivalChoice(stay,travel,destination,.1,1)*.9;
 if(adv>best){best=adv;plans[i][g]={j,stay,travel,destination,duration:.1,cost:.05,catabolism:.3,rate:2};}
 }alloc[i][g]=.5*best;
 }return {plans,alloc};
}
export function launch(tiles,p,plans,dt){let q=0;for(let i=0;i<tiles.length;i++)for(const g of guilds){const z=plans[i][g];if(z)q+=depart(tiles,p,i,z.j,g,dt,z);}return q;}
export function advanceCoupled(tiles,p,dt,knowledge,wet){
 let dead=0,arrived=0,metabolism=0;
 for(let k=p.length-1;k>=0;k--){
 const a=p[k],t=Math.min(dt,a.remaining),s=tiles[a.remaining>.05?a.i:a.j];
 const need=a.body*.5*t,e=Math.min(a.reserve,need),b=Math.min(a.body,need-e);
 a.reserve-=e;a.body-=b;s.mineral[0]+=e+b;s.mineral[1]+=.1*b;s.mineral[2]+=.01*b;metabolism+=e+b;
 const f=-Math.expm1(-(a.travel+2*(need?b/need:0))*t),d=a.body*f,r=a.reserve*f;
 a.body-=d;a.reserve-=r;s.carcass[0]+=d+r;s.carcass[1]+=.1*d;s.carcass[2]+=.01*d;dead+=d;a.remaining-=t;
 if(a.remaining<=1e-14){const z=tiles[a.j][a.g];z.body+=a.body;z.reserve+=a.reserve;arrived+=a.body;if(a.body>0)knowledge[a.i+':'+a.j+':'+a.g]=hazard(tiles[a.j],a.g,wet[a.j]);p.splice(k,1);}
 }return {dead,arrived,metabolism};
}
