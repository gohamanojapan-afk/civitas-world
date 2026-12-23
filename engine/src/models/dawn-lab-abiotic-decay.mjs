// Effective abiotic rates per year; exposure is a dimensionless surface fraction.
// Fragmentation transfers organic C,N,P intact; mineralization is a separate pathway.
export function abioticDecay(state,{dt,exposure=1,fragmentationRate=0,mineralizationRate=0,labileMineralizationRate=0}={}){
 const valid=x=>Number.isFinite(x)&&x>=0,keys=['C','N','P'];
 const {detritus,labile={C:0,N:0,P:0},mineral}=state;
 if(![dt,exposure,fragmentationRate,mineralizationRate,labileMineralizationRate,...keys.flatMap(k=>[detritus[k],labile[k]]),mineral.N,mineral.P].every(valid)||dt===0||exposure>1)throw RangeError('abiotic inputs');
 const rate=(fragmentationRate+mineralizationRate)*exposure;
 const fraction=-Math.expm1(-rate*dt);
 const f=rate?fraction*fragmentationRate*exposure/rate:0;
 const m=fraction-f;
 const l=-Math.expm1(-labileMineralizationRate*exposure*dt);
 const next={...state,detritus:{},labile:{},mineral:{...mineral}};
 const released={};
 for(const k of keys){
  const fragmented=detritus[k]*f, direct=detritus[k]*m, secondary=labile[k]*l;
  next.detritus[k]=detritus[k]-fragmented-direct;
  next.labile[k]=labile[k]+fragmented-secondary;
  released[k]=direct+secondary;
 }
 for(const k of ['N','P'])next.mineral[k]+=released[k];
 const residual=Object.fromEntries(keys.map(k=>[k,detritus[k]+labile[k]-next.detritus[k]-next.labile[k]-(k==='C'?released.C:next.mineral[k]-mineral[k])]));
 return {state:next,respiration:released.C,released,residual};
}
