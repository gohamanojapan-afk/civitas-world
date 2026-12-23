import {regenerationEcosystemStep} from './dawn-lab-regeneration-ecosystem.mjs';
import {energyDemography} from './dawn-lab-energy.mjs';
// Detached three-level model. Energy is reference-food equivalent, not physical mass.
export function regenerationPredatorStep(s,p,dt){
 const {animal={},predator={},carcassDecay=2,...plant}=p;
 const {bodyN=2,intake=365,birth=.3,death=.1,starvation=1.5,maintenanceFraction=.7,reserveDays=30,birthEnergy=200,killRate=12,halfSaturation=.5,preyEnergy=60,edibleFraction=.8,interference=0,responsePower=1,limitHunting=false}=predator;
 const preyN=animal.bodyN??1;
 if(![s.predators,s.predatorReserve,s.carcassN,s.animals,s.reserve??0,carcassDecay,killRate,halfSaturation,preyEnergy,edibleFraction,interference,responsePower,dt].every(x=>Number.isFinite(x)&&x>=0)||!dt||responsePower<1||typeof limitHunting!=='boolean'||!halfSaturation||edibleFraction>1||animal.energy?.bodyN!==undefined)throw RangeError('predator inputs');
 const total=x=>.015*(x.shoot+x.root+x.seed+x.litter)+x.mineral+x.wasteN+x.animals*preyN+x.predators*bodyN+x.carcassN;
 const returned=s.carcassN*(-Math.expm1(-carcassDecay*dt));
 const a=regenerationEcosystemStep({...s,mineral:s.mineral+returned},{...plant,animal},dt);
 const h=a.state.animals;
 const response=h?1/(1+Math.pow(halfSaturation/h,responsePower)+interference*s.predators):0;
 const perKill=(preyEnergy+(h?(a.state.reserve??0)/h:0))*edibleFraction;
 const target=s.predators*(intake*maintenanceFraction*dt+birth*dt*birthEnergy+intake*maintenanceFraction*reserveDays/365);
 const need=Math.max(0,target-s.predatorReserve);
 const cap=limitHunting?(perKill?need/perKill:0):Infinity;
 const kills=Math.min(h,cap,s.predators*killRate*dt*response);
 const removedReserve=h?(a.state.reserve??0)*kills/h:0;
 const foodN=kills*preyN*edibleFraction;
 const foodEnergy=(kills*preyEnergy+removedReserve)*edibleFraction;
 const e=energyDemography({animals:s.predators,reserve:s.predatorReserve,foodEnergy,foodN},{bodyN,intake,birth,death,starvation,maintenanceFraction,reserveDays,birthEnergy},dt);
 const state={...a.state,animals:h-kills,reserve:Math.max(0,(a.state.reserve??0)-removedReserve),predators:e.animals,predatorReserve:e.reserve,carcassN:s.carcassN-returned+kills*preyN-foodN+e.deaths*bodyN,wasteN:a.state.wasteN+foodN-e.births*bodyN};
 return {state,kills,foodN,foodEnergy,removedReserve,inedibleEnergy:(kills*preyEnergy+removedReserve)*(1-edibleFraction),predatorEnergy:e,production:a.production,herbivoreEnergy:a.herbivoreEnergy,eaten:a.eaten,nResidual:total(s)-total(state)};
}
