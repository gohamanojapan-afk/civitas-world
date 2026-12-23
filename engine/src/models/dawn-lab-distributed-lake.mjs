import {distributedAquifer} from './dawn-lab-distributed-aquifer.mjs';
import {basinGeometry,terrainSpillStep} from './dawn-lab-terrain-spill.mjs';
// Common head exchange, bounded by joint equilibrium and pore capacity.
export function distributedLakeStep(bands,base,sy,lakeBands,ground,lake,recharge,k,dt,sill,pet){
 if(![ground,lake,recharge,k,dt,pet,sill].every(Number.isFinite)||Math.min(ground,lake,recharge,k,pet)<0||dt<=0)throw RangeError('lake step');
 const a=distributedAquifer(bands,base,sy,ground+recharge);
 let g=a.ground,l=lake+a.overflow;
 const total=g+l,cap=a.capacity;
 const diff=v=>distributedAquifer(bands,base,sy,v).head-basinGeometry(lakeBands,total-v).level;
 let lo=0,hi=Math.min(cap,total);
 if(diff(lo)>=0)hi=lo;
 else if(diff(hi)<=0)lo=hi;
 else for(let i=0;i<40;i++){let m=(lo+hi)/2;if(diff(m)>0)hi=m;else lo=m;}
 const eq=(lo+hi)/2;
 const q=(g-eq)*(-Math.expm1(-k*dt));
 g-=q;l+=q;
 const evap=Math.min(l,pet*basinGeometry(lakeBands,l).area*1000*dt);l-=evap;
 const s=terrainSpillStep(lakeBands,l,sill,dt);l=s.volume;
 return {...distributedAquifer(bands,base,sy,g),lake:l,exchange:q,evap,spill:s.spill,residual:ground+lake+recharge-g-l-evap-s.spill};
}
