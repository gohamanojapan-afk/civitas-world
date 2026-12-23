export const poolNames=['labile','structural','stabilized','refractory'];
const keys=['C','N','P'];
export function organicPoolStep(pools,{dt,exposure=1,rates={},transfers={}}={}){
 const valid=v=>Number.isFinite(v)&&v>=0;
 if(!valid(dt)||dt===0||!valid(exposure)||exposure>1)throw RangeError('pool settings');
 const next=Object.fromEntries(poolNames.map(p=>[p,{C:0,N:0,P:0}]));
 const released={C:0,N:0,P:0};
 for(const p of poolNames){
  const stock=pools[p],rate=rates[p]??0,targets=transfers[p]??{};
  if(!stock||!keys.every(k=>valid(stock[k]))||!valid(rate)||Object.entries(targets).some(([q,v])=>!poolNames.includes(q)||q===p||!valid(v)))throw RangeError('pool inputs');
  const total=rate+Object.values(targets).reduce((a,b)=>a+b,0);
  if(!Number.isFinite(total))throw RangeError('rate overflow');
  const fraction=-Math.expm1(-total*exposure*dt);
  for(const k of keys){
   const moved=stock[k]*fraction;
   next[p][k]+=stock[k]-moved;
   if(total){released[k]+=moved*rate/total;for(const [q,v] of Object.entries(targets))next[q][k]+=moved*v/total;}
  }
 }
 const residual=Object.fromEntries(keys.map(k=>[k,poolNames.reduce((s,p)=>s+pools[p][k]-next[p][k],0)-released[k]]));
 return {pools:next,released,residual};
}
