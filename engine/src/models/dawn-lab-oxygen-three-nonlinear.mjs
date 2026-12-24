import {oxygenThreeLinear as linear} from './dawn-lab-oxygen-three-reservoir.mjs';
export function oxygenThreeCompetition(s,{dt,a,b,c,d,guilds,tolerance=1e-8,maxDepth=20}){
 if(![s.air,s.pore,s.water,dt,a,b,c,d,tolerance].every(v=>Number.isFinite(v)&&v>=0)||!tolerance||!Number.isInteger(maxDepth)||maxDepth<0||!guilds.every(g=>typeof g.id==='string'&&Number.isFinite(g.vmax)&&g.vmax>=0&&Number.isFinite(g.half)&&g.half>0))throw RangeError('oxygen inputs');
 const g=[...guilds].sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0);
 if(new Set(g.map(x=>x.id)).size!==g.length)throw RangeError('duplicate guild');
 const rates=w=>g.map(x=>x.vmax/(x.half+w));
 let evaluations=0;
 const trial=(x,h)=>{const m=linear(x,{dt:h/2,a,b,c,d,sinks:rates(x.water)});evaluations+=2;return linear(x,{dt:h,a,b,c,d,sinks:rates(m.water)});};
 const join=(l,r)=>({...r,used:l.used.map((v,i)=>v+r.used[i])});
 const solve=(x,h,tol,depth)=>{
  const coarse=trial(x,h),l=trial(x,h/2),fine=join(l,trial(l,h/2));
  const error=Math.max(...['air','pore','water'].map(k=>Math.abs(coarse[k]-fine[k])),...fine.used.map((v,i)=>Math.abs(v-coarse.used[i])));
  if(error<=tol)return fine;
  if(depth>=maxDepth)throw RangeError('oxygen tolerance not reached');
  const left=solve(x,h/2,tol/2,depth+1);return join(left,solve(left,h/2,tol/2,depth+1));
 };
 const z=solve(s,dt,tolerance,0);
 return {...z,used:Object.fromEntries(g.map((x,i)=>[x.id,z.used[i]])),evaluations};
}
