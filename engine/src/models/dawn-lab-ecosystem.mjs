import {ediblePlantStep} from './dawn-lab-edible-plants.mjs';
import {herbivoreStep} from './dawn-lab-herbivore.mjs';
export function ecosystemStep(s,p,dt){
 const {wasteDecay=2,animal={},...plant}=p;
 if(!Number.isFinite(wasteDecay)||wasteDecay<0)throw RangeError('waste decay');
 const bodyN=animal.bodyN??1;
 const total=x=>.015*(x.grass+x.dryGrass)+.003*x.wood+.02*x.leaf+x.litterN+x.mineral+x.wasteN+x.animals*bodyN;
 const returned=s.wasteN*(-Math.expm1(-wasteDecay*dt));
 const a=ediblePlantStep({...s,mineral:s.mineral+returned},plant,dt);
 const b=herbivoreStep({...a.state,animals:s.animals,reserve:s.reserve??0,wasteN:s.wasteN-returned},animal,dt);
 return {...b,production:a.production,input:a.input,loss:a.loss,nResidual:total(s)+a.input-a.loss-total(b.state)};
}
