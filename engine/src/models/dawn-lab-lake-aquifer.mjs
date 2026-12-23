import {basinGeometry} from './dawn-lab-terrain-spill.mjs';
// Exact equilibrium bound via monotone bisection; relaxation toward equilibrium.
// Aquifer storage coefficient m3/m, lake volume m3, conductance m2/year.
export function lakeAquiferExchange(bands,lake,ground,base,storage,k,dt){
 if(![lake,ground,base,storage,k,dt].every(Number.isFinite)||lake<0||ground<0||storage<=0||k<0||dt<=0)throw RangeError('exchange');
 const total=lake+ground;
 const diff=v=>basinGeometry(bands,v).level-base-(total-v)/storage;
 let lo=0,hi=total;
 for(let i=0;i<60;i++){const mid=(lo+hi)/2;if(diff(mid)>0)hi=mid;else lo=mid;}
 const eq=(lo+hi)/2;
 const target=diff(0)>=0?0:diff(total)<=0?total:eq;
 const area=basinGeometry(bands,Math.max(lake,target)).area*1e6;
 const rate=k*(1/storage+(area>0?1/area:0));
 const q=(lake-target)*(-Math.expm1(-rate*dt));
 return {lake:lake-q,ground:ground+q,flux:q,equilibriumLake:target,residual:total-(lake-q)-(ground+q)};
}
