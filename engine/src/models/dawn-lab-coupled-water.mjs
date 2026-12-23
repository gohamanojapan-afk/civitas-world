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
