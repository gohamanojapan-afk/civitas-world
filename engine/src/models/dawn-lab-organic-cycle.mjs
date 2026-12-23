import {microbialCycleStep} from './dawn-lab-microbial-cycle.mjs';
// Carbon stocks and fluxes: kg C per square metre of land.
// Atmospheric carbon is an explicit external exchange, not created by growth.
export function organicCycleStep(state,{assimilation=0,litter=0,moisture=0,dt,decayRate=.2,humification=.2,humusDecay=.02,microbialParams={}}){
 const {live=0,detritus=0,humus=0}=state;
 if(![live,detritus,humus,assimilation,litter,moisture,dt,decayRate,humification,humusDecay].every(v=>Number.isFinite(v)&&v>=0)||moisture>1||humification>1||dt<=0||litter>live+assimilation)throw RangeError('organic cycle');
 if(state.microbes!==undefined){
 const m=microbialCycleStep({detritus,microbes:state.microbes},{...microbialParams,litter,moisture,dt});
 const stabilized=m.respiration*humification;
 const oldHumusLoss=humus*(-Math.expm1(-humusDecay*moisture*dt));
 const respiration=m.respiration-stabilized+oldHumusLoss;
 const next={live:live+assimilation-litter,detritus:m.state.detritus,humus:humus+stabilized-oldHumusLoss,microbes:m.state.microbes};
 return {state:next,assimilation,litter,respiration,decomposed:m.consumed,stabilized,microbial:m,residual:live+detritus+humus+state.microbes+assimilation-respiration-next.live-next.detritus-next.humus-next.microbes};
 }
 const dead=detritus+litter;
 const decomposed=dead*(-Math.expm1(-decayRate*moisture*dt));
 const stabilized=decomposed*humification;
 const oldHumusLoss=humus*(-Math.expm1(-humusDecay*moisture*dt));
 const respiration=decomposed-stabilized+oldHumusLoss;
 const next={live:live+assimilation-litter,detritus:dead-decomposed,humus:humus+stabilized-oldHumusLoss};
 return {state:next,assimilation,respiration,litter,decomposed,stabilized,residual:live+detritus+humus+assimilation-respiration-next.live-next.detritus-next.humus};
}
