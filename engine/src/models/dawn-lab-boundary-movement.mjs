import {guilds} from './dawn-lab-local-migration.mjs';
// Uniform distance to face, conditional on reaching it within reach km.
export function boundaryDistance(width,reach){const span=Math.min(width,reach);return {fraction:span/width,mean:span/2};}
// Equal-area cells; density units kg/m². Instant crossing is ordinary activity,
// not a fasting transit. Extra cost is charged only beyond routine travel.
export function boundaryMove(ts,edges,dt,{width=69,D=952.2,reach=10,routine=5,costPerKm=.001,mode=0,integrated=false,physicalCost=false,resourceBias=0,wet=null,matchedBudget=false,resourceMemory=null,observationYears=0,region=null,regionalFlux=null}={}){
 const dist=boundaryDistance(width,reach),rate=D/(width*width),moves=[],out=ts.map(()=>Object.fromEntries(guilds.map(g=>[g,0])));
 let foods=resourceBias>0&&wet?ts.map((s,k)=>({grazer:wet[k]*s.plants.p.carbon/(s.plants.p.carbon+.001),predator:s.grazer.body/(s.grazer.body+.0001)+s.carcass[0]/(s.carcass[0]+.0001),scavenger:s.carcass[0]/(s.carcass[0]+.00001)})):null;
 if(foods&&resourceMemory&&observationYears>0){if(!resourceMemory.scores)resourceMemory.scores=foods;else{const alpha=-Math.expm1(-dt/observationYears);for(let i=0;i<foods.length;i++)for(const g of guilds)resourceMemory.scores[i][g]+=alpha*(foods[i][g]-resourceMemory.scores[i][g]);}foods=resourceMemory.scores;}
 const target=matchedBudget?ts.map(()=>Object.fromEntries(guilds.map(g=>[g,0]))):null;
 for(const [u,v] of edges)for(const [i,j] of [[u,v],[v,u]])for(const g of guilds){
 const a=ts[i][g],b=ts[j][g];let q=rate*dt*Math.max(0,a.body-b.body);
 if(target)target[i][g]+=q;
 if(foods){const diff=foods[j][g]-foods[i][g];q=rate*dt*Math.max(0,a.body*Math.exp(resourceBias*diff/2)-b.body*Math.exp(-resourceBias*diff/2));}
 if(mode>=4&&g==='predator')q+=rate*dt*a.body*Math.max(0,ts[j].grazer.body-ts[i].grazer.body)/(ts[j].grazer.body+ts[i].grazer.body+1e-30);
 if(q>0){moves.push({i,j,g,q});out[i][g]+=q;}
 }
 if(matchedBudget){for(const m of moves)m.q*=Math.min(ts[m.i][m.g].body,target[m.i][m.g])/out[m.i][m.g];for(const a of out)for(const g of guilds)a[g]=0;for(const m of moves)out[m.i][m.g]+=m.q;}
 const delta=ts.map(()=>Object.fromEntries(guilds.map(g=>[g,[0,0]]))),log={depart:0,cost:0,hunt:0,predatorDepart:0};
 for(const m of moves){const {i,j,g}=m,a=ts[i][g],q=m.q>0?m.q*Math.min(1,a.body/out[i][g]):0,e=a.body?a.reserve*q/a.body:0;
 const span=2*dist.mean,excess=span?Math.max(0,span-routine)**2/(2*span):0,fee=mode===0?0:costPerKm*(physicalCost?width*(mode===1?1:.25):mode===1?dist.mean:excess),c=Math.min(e,q*fee),b=Math.min(q,Math.max(0,q*fee-c));
 delta[i][g][0]-=q;delta[i][g][1]-=e;delta[j][g][0]+=q-b;delta[j][g][1]+=e-c;ts[i].mineral[0]+=c+b;ts[i].mineral[1]+=.1*b;ts[i].mineral[2]+=.01*b;m.arrived=q-b;log.depart+=q;log.cost+=c+b;if(g==='predator'){log.predatorDepart+=q;if(regionalFlux){const u=region[i],v=region[j];regionalFlux.loss[u]+=b;if(u!==v){regionalFlux.depart[u]+=q;regionalFlux.arrive[v]+=q-b;regionalFlux.crossLoss[u]+=b;}}}
 }
 for(let i=0;i<ts.length;i++)for(const g of guilds){ts[i][g].body+=delta[i][g][0];ts[i][g].reserve+=delta[i][g][1];}
 // Boundary encounter proxy: only co-directional migrating prey can be eaten.
 // Credit consumed carbon to reserve, tissue nutrients to mineral; no extra births.
 if(integrated)log.offers=ts.map(()=>0);
 if(mode>=3)for(const m of moves.filter(m=>m.g==='predator')){
 const prey=moves.find(x=>x.i===m.i&&x.j===m.j&&x.g==='grazer');if(!prey)continue;
 const s=ts[m.j],a=s.grazer,p=s.predator,q=Math.min(a.body,prey.arrived*.1,m.arrived*.02);if(!q)continue;
 if(integrated){log.offers[m.j]+=q;continue;}
 const e=a.reserve*q/a.body;a.body-=q;a.reserve-=e;p.reserve+=q+e;s.mineral[1]+=.1*q;s.mineral[2]+=.01*q;log.hunt+=q;
 }
 return log;
}
