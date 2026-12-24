import {coupledOxygenStep as linear} from './dawn-lab-oxygen-coupled.mjs';
// Monod consumption Vmax*water/(half+water), stocks kg, rates per year.
// Frozen coefficient exponential midpoint, adaptive step doubling.
export function nonlinearOxygenStep(s,{dt,a,b,vmax,half,tolerance=1e-8,maxDepth=20}){
 if(![s.air,s.water,dt,a,b,vmax,half,tolerance].every(x=>Number.isFinite(x)&&x>=0)||half===0||tolerance===0||!Number.isInteger(maxDepth)||maxDepth<0)throw RangeError('nonlinear oxygen inputs');
 let evaluations=0,accepted=0;
 const trial=(x,h)=>{
  const m=linear(x,{dt:h/2,a,b,c:vmax/(half+x.water)});
  evaluations+=2;
  return linear(x,{dt:h,a,b,c:vmax/(half+m.water)});
 };
 const solve=(x,h,tol,depth)=>{
  const coarse=trial(x,h),left=trial(x,h/2),right=trial(left,h/2);
  const error=Math.max(Math.abs(coarse.air-right.air),Math.abs(coarse.water-right.water),Math.abs(coarse.consumed-left.consumed-right.consumed));
  if(error<=tol){accepted++;return {air:right.air,water:right.water,consumed:left.consumed+right.consumed};}
  if(depth>=maxDepth)throw RangeError('oxygen tolerance not reached');
  const l=solve(x,h/2,tol/2,depth+1),r=solve(l,h/2,tol/2,depth+1);
  return {air:r.air,water:r.water,consumed:l.consumed+r.consumed};
 };
 return {...solve(s,dt,tolerance,0),evaluations,accepted};
}
