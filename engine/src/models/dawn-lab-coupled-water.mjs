import {refinedSoilWaterStep} from './dawn-lab-soil-water.mjs';
import {floodplainStep} from './dawn-lab-floodplain.mjs';
// Local coupled water ledger. Infiltration enters soil surface next step;
// evaporation and terminal discharge are explicit boundary fluxes.
export function coupledWaterStep(s,p,dt){
 const scale=p.area*1000;
 if(!Number.isFinite(scale)||scale<=0)throw RangeError('area');
 const a=refinedSoilWaterStep({...s.land,surface:s.land.surface+s.pending/scale},p.land,dt);
 const b=floodplainStep(s.river,{...p.river,input:(a.runoff+a.out)*scale+p.upstream,area:p.basinArea},dt);
 const state={land:a.state,river:b.state,pending:b.infiltration};
 const total=x=>scale*(x.land.surface+x.land.soil+x.land.ground)+x.river.channel+x.river.basin+x.pending;
 const input=a.input*scale+p.upstream,evaporation=(a.evaporation+a.et)*scale+b.evaporation,outlet=b.spill+b.discharge;
 return {state,input,evaporation,outlet,flood:b.flood,infiltration:b.infiltration,residual:total(s)+input-evaporation-outlet-total(state)};
}

// Synchronize all exchanges at a common internal resolution.
export function synchronizedWaterStep(s,p,dt){
 const maxStep=p.maxStep??1/3072;
 if(!Number.isFinite(dt)||dt<=0||!Number.isFinite(maxStep)||maxStep<=0)throw RangeError('step');
 const n=Math.ceil(dt/maxStep),h=dt/n;
 if(n>1000000)throw RangeError('substeps');
 let state=s,tot={input:0,evaporation:0,outlet:0,flood:0,infiltration:0,residual:0};
 for(let i=0;i<n;i++){
  const z=coupledWaterStep(state,{...p,upstream:p.upstream/n,land:{...p.land,maxStep:h}},h);
  state=z.state;for(const k of Object.keys(tot))tot[k]+=z[k];
 }
 return {state,...tot};
}
