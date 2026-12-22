import {seasonalForageStep} from './dawn-lab-seasonal.mjs';
// Detached illustrative woody pool; all stocks kg dry matter per ha.
export function mixedForageStep(s,p,dt){
 const {moisture,grassCapacity,woodCapacity,woodGrowth=.15,woodMortality=.02,leafRatio=.12,dryLeafFraction=.3,leafGrowth=8,leafFall=4,litterDecay=1.5}=p;
 if(![s.grass,s.grassLitter,s.wood,s.leaf,s.woodLitter,moisture,grassCapacity,woodCapacity,woodGrowth,woodMortality,leafRatio,dryLeafFraction,leafGrowth,leafFall,litterDecay,dt].every(x=>Number.isFinite(x)&&x>=0)||moisture>1||dryLeafFraction>1||dt===0)throw RangeError('mixed forage inputs');
 const g=seasonalForageStep({live:s.grass,dead:s.grassLitter},{capacity:grassCapacity,moisture},dt);
 const woodProduction=Math.max(0,woodCapacity-s.wood)*(-Math.expm1(-woodGrowth*moisture*dt));
 const woodDeath=(s.wood+woodProduction)*(-Math.expm1(-woodMortality*dt));
 const wood=s.wood+woodProduction-woodDeath;
 const target=wood*leafRatio*(dryLeafFraction+(1-dryLeafFraction)*moisture);
 const leafProduction=Math.max(0,target-s.leaf)*(-Math.expm1(-leafGrowth*dt));
 const leafDeath=Math.max(0,s.leaf-target)*(-Math.expm1(-leafFall*dt));
 const leaf=s.leaf+leafProduction-leafDeath;
 const litter=s.woodLitter+woodDeath+leafDeath;
 const decay=litter*(-Math.expm1(-litterDecay*dt));
 const state={grass:g.live,grassLitter:g.dead,wood,leaf,woodLitter:litter-decay};
 const production=g.production+woodProduction+leafProduction,decomposed=g.decomposed+decay;
 return {state,production,decomposed,residual:Object.values(s).reduce((a,b)=>a+b,0)+production-decomposed-Object.values(state).reduce((a,b)=>a+b,0)};
}
