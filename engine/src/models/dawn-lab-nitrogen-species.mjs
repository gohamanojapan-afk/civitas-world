// All stocks and requested fluxes are kg of elemental N per m2, not compound mass.
// Simultaneous transfers use start-of-step stocks; competing outgoing fluxes share availability.
export const nitrogenSpecies=['organic','ammonium','nitrite','nitrate','atmosphere','plant','microbes'];
export const nitrogenReactions={
 mineralization:['organic','ammonium'],fixation:['atmosphere','ammonium'],
 ammoniaOxidation:['ammonium','nitrite'],nitriteOxidation:['nitrite','nitrate'],
 denitrification:['nitrate','atmosphere'],plantAmmonium:['ammonium','plant'],
 plantNitrate:['nitrate','plant'],microbialAmmonium:['ammonium','microbes'],
 microbialNitrate:['nitrate','microbes'],plantDeath:['plant','organic'],microbialDeath:['microbes','organic']
};
export function nitrogenSpeciesStep(state,requests={}){
 const valid=x=>Number.isFinite(x)&&x>=0;
 if(!nitrogenSpecies.every(k=>valid(state[k]))||Object.entries(requests).some(([k,v])=>!Object.hasOwn(nitrogenReactions,k)||!valid(v)))throw RangeError('nitrogen stocks or fluxes');
 const totals=Object.fromEntries(nitrogenSpecies.map(k=>[k,0]));
 for(const [k,v] of Object.entries(requests))totals[nitrogenReactions[k][0]]+=v;
 if(!Object.values(totals).every(valid))throw RangeError('flux overflow');
 const next=Object.fromEntries(nitrogenSpecies.map(k=>[k,state[k]-Math.min(state[k],totals[k])]));
 const actual={};
 for(const [k,v] of Object.entries(requests)){
  const [from,to]=nitrogenReactions[k];
  actual[k]=totals[from]?v/totals[from]*Math.min(state[from],totals[from]):0;
  next[to]+=actual[k];
 }
 const residual=nitrogenSpecies.reduce((s,k)=>s+state[k]-next[k],0);
 return {state:next,actual,residual};
}
