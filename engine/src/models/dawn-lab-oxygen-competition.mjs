import {coupledOxygenStep as linear} from './dawn-lab-oxygen-coupled.mjs';
// Fixed guild capacities (kg O2/year) and half-saturation stocks (kg O2).
export function oxygenCompetition(s,{dt,a,b,guilds,tolerance=1e-8,maxDepth=20}){
 const g=[...guilds].sort((x,y)=>x.id.localeCompare(y.id));
 if(new Set(g.map(x=>x.id)).size!==g.length||!g.every(x=>typeof x.id==='string'&&Number.isFinite(x.vmax)&&x.vmax>=0&&Number.isFinite(x.half)&&x.half>0)||![s.air,s.water,dt,a,b,tolerance].every(x=>Number.isFinite(x)&&x>=0)||!tolerance||!Number.isInteger(maxDepth)||maxDepth<0)throw RangeError('oxygen competition inputs');
 const rates=w=>g.map(x=>x.vmax/(x.half+w));
 const sum=x=>x.reduce((a,b)=>a+b,0);
 let evaluations=0;
 const trial=(x,h)=>{
  const m=linear(x,{dt:h/2,a,b,c:sum(rates(x.water))});
  const k=rates(m.water),c=sum(k),z=linear(x,{dt:h,a,b,c});
  evaluations+=2;
  return {...z,used:k.map(v=>c?z.consumed*v/c:0)};
 };
 const join=(l,r)=>({air:r.air,water:r.water,consumed:l.consumed+r.consumed,used:l.used.map((v,i)=>v+r.used[i])});
 const solve=(x,h,tol,depth)=>{
  const coarse=trial(x,h),l=trial(x,h/2),fine=join(l,trial(l,h/2));
  const error=Math.max(Math.abs(coarse.air-fine.air),Math.abs(coarse.water-fine.water),Math.abs(coarse.consumed-fine.consumed),...fine.used.map((v,i)=>Math.abs(v-coarse.used[i])));
  if(error<=tol)return fine;
  if(depth>=maxDepth)throw RangeError('oxygen competition tolerance not reached');
  const left=solve(x,h/2,tol/2,depth+1);
  return join(left,solve(left,h/2,tol/2,depth+1));
 };
 const z=solve(s,dt,tolerance,0);
 return {...z,used:Object.fromEntries(g.map((x,i)=>[x.id,z.used[i]])),evaluations};
}
