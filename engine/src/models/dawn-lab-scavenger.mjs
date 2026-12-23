import {regenerationPredatorStep} from './dawn-lab-regeneration-predator.mjs';
import {energyDemography} from './dawn-lab-energy.mjs';
export function scavengerStep(s,p,dt){
 const {scavenger={},carcassDecay=2,...base}=p;
 const animal=base.animal??{},predator=base.predator??{};
 const hn=animal.bodyN??1,pn=predator.bodyN??2,he=predator.preyEnergy??60,pe=120;
 const {bodyN=1,bodyEnergy=60,intake=365,birth=.4,death=.1,starvation=1.5,maintenanceFraction=.7,reserveDays=30,birthEnergy=100,halfSaturation=5,plantDiet=0,plantQuality=.5,plantHalfSaturation=10}=scavenger;
 if(!animal.energy||! [s.scavengers,s.scavengerReserve,s.carcassEnergy,carcassDecay,halfSaturation,bodyEnergy,he,plantDiet,plantQuality,plantHalfSaturation].every(x=>Number.isFinite(x)&&x>=0)||!halfSaturation||plantDiet>1||plantQuality>1||!plantHalfSaturation||bodyEnergy>birthEnergy||he>(animal.energy.birthEnergy??animal.birthEnergy??100)||pe>(predator.birthEnergy??200))throw RangeError('scavenger inputs');
 const totalN=x=>.015*(x.shoot+x.root+x.seed+x.litter)+x.mineral+x.wasteN+x.animals*hn+x.predators*pn+x.carcassN+x.scavengers*bodyN;
 const totalE=x=>x.animals*he+x.predators*pe+x.scavengers*bodyEnergy+(x.reserve??0)+x.predatorReserve+x.scavengerReserve+x.carcassEnergy;
 const a=regenerationPredatorStep(s,{...base,carcassDecay},dt),h=a.herbivoreEnergy,e=a.predatorEnergy;
 const decay=s.carcassEnergy*(-Math.expm1(-carcassDecay*dt));
 let x={...a.state,carcassN:a.state.carcassN+h.deaths*hn,wasteN:a.state.wasteN-h.deaths*hn,carcassEnergy:s.carcassEnergy-decay+h.deaths*he+h.deadReserve+e.deaths*pe+e.deadReserve+a.inedibleEnergy};
 const available=x.carcassEnergy;
 const foodEnergy=Math.min(available,s.scavengers*intake*dt*available/(available+halfSaturation));
 const foodN=available?x.carcassN*foodEnergy/available:0;
 const plantDemand=Math.min(s.scavengers*intake*dt*plantDiet,Math.max(0,s.scavengers*intake*dt-foodEnergy));
 const plantEaten=plantQuality?Math.min(x.shoot,plantDemand*x.shoot/(x.shoot+plantHalfSaturation)/plantQuality):0;
 const plantEnergy=plantEaten*plantQuality,plantN=plantEaten*.015;
 x.shoot-=plantEaten;
 const z=energyDemography({animals:s.scavengers,reserve:s.scavengerReserve,foodEnergy:foodEnergy+plantEnergy,foodN:foodN+plantN},{bodyN,intake,birth,death,starvation,maintenanceFraction,reserveDays,birthEnergy},dt);
 x={...x,scavengers:z.animals,scavengerReserve:z.reserve,carcassN:x.carcassN-foodN+z.deaths*bodyN,carcassEnergy:available-foodEnergy+z.deaths*bodyEnergy+z.deadReserve,wasteN:x.wasteN+foodN+plantN-z.births*bodyN};
 const heat=decay+h.maintenance+h.dissipated+h.reproduction-h.births*he+e.maintenance+e.dissipated+e.reproduction-e.births*pe+z.maintenance+z.dissipated+z.reproduction-z.births*bodyEnergy;
 const input=plantEnergy+a.eaten.reduce((v,q,i)=>v+q*(animal.quality??[1,.45,.8])[i],0);
 return {state:x,foodEnergy,foodN,plantEaten,plantEnergy,plantN,decay,heat,input,nResidual:totalN(s)-totalN(x),energyResidual:totalE(s)+input-heat-totalE(x)};
}
