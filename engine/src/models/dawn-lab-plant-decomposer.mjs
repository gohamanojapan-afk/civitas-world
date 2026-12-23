import {regenerationStep} from './dawn-lab-regeneration.mjs';
import {decomposerStep} from './dawn-lab-decomposer.mjs';
// Closed nitrogen budget; plant dry matter is not a closed carbon budget.
export function plantDecomposerStep(s,p,dt){
 const {microbe={},microbialMoisture=p.moisture??1,mode='dynamic',...plant}=p;
 if(!['dynamic','fixed'].includes(mode)||plant.harvest)throw RangeError('mode/harvest');
 const q=.015;
 const total=x=>q*(x.shoot+x.root+x.seed+x.litter)+x.mineral+x.microbialN+x.dormantN;
 const a=regenerationStep(s,{...plant,decay:mode==='dynamic'?0:(plant.decay??1.5)},dt);
 let x={...a.state,microbialN:s.microbialN,dormantN:s.dormantN};
 if(mode==='dynamic'){
  const b=decomposerStep({litterN:x.litter*q,dungN:0,carrionN:0,mineralN:x.mineral,microbialN:x.microbialN,dormantN:x.dormantN},{...microbe,moisture:microbialMoisture},dt);
  x={...x,litter:b.state.litterN/q,mineral:b.state.mineralN,microbialN:b.state.microbialN,dormantN:b.state.dormantN};
 }
 return {state:x,production:a.production,nResidual:total(s)-total(x)};
}
