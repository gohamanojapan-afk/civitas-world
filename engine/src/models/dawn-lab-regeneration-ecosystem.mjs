import {regenerationStep} from './dawn-lab-regeneration.mjs';
import {herbivoreStep} from './dawn-lab-herbivore.mjs';
// Grass-only comparison. dryGrass is an edible subset of litter, not extra mass.
export function regenerationEcosystemStep(s,p,dt){
 const {animal={},wasteDecay=2,...plant}=p;
 if(!Number.isFinite(wasteDecay)||wasteDecay<0||!Number.isFinite(s.dryGrass)||s.dryGrass<0||s.dryGrass>s.litter||animal.energy?.bodyN!==undefined||plant.harvest!==undefined)throw RangeError('inputs');
 const bodyN=animal.bodyN??1;
 const total=x=>.015*(x.shoot+x.root+x.seed+x.litter)+x.mineral+x.wasteN+x.animals*bodyN;
 const returned=s.wasteN*(-Math.expm1(-wasteDecay*dt));
 const deadShoot=s.shoot*(-Math.expm1(-(plant.senescence??6)*(1-(plant.moisture??1))*dt));
 const a=regenerationStep({...s,mineral:s.mineral+returned},plant,dt);
 const dryGrass=Math.min(a.state.litter,(s.dryGrass+deadShoot)*Math.exp(-(plant.decay??1.5)*dt));
 const b=herbivoreStep({grass:a.state.shoot,dryGrass,leaf:0,animals:s.animals,reserve:s.reserve??0,mineral:a.state.mineral,wasteN:s.wasteN-returned},animal,dt);
 const state={...a.state,shoot:b.state.grass,litter:Math.max(0,a.state.litter-b.eaten[1]),dryGrass:b.state.dryGrass,animals:b.state.animals,reserve:b.state.reserve,wasteN:b.state.wasteN,mineral:b.state.mineral};
 return {state,production:a.production,eaten:b.eaten,herbivoreEnergy:b.energy,nResidual:total(s)-total(state)};
}
