import {nutrientCompetition} from './dawn-lab-nutrient-competition.mjs';
// Stocks kg element/m2. Fixed organism stoichiometry; detritus composition can vary.
// Turnover precedes simultaneous growth; substrate consumption is scaled with microbial growth.
export function coupledNutrientStep(state,{plantDemand=0,plantDeath=0,microbialDeath=0,consumption=0,yieldFraction=.4,plantRatios={N:.025,P:.002},microbialRatios={N:.1,P:.01}}={}){
 const valid=v=>Number.isFinite(v)&&v>=0;
 const {plant,microbes,detritus,mineral}=state;
 if(![plantDemand,plantDeath,microbialDeath,consumption,yieldFraction,plant,microbes,...['C','N','P'].map(k=>detritus[k]),mineral.N,mineral.P].every(valid)||plantDeath>plant||microbialDeath>microbes||yieldFraction<=0||yieldFraction>1)throw RangeError('coupled stocks');
 const dead={C:detritus.C+plantDeath+microbialDeath};
 for(const k of ['N','P'])dead[k]=detritus[k]+plantDeath*plantRatios[k]+microbialDeath*microbialRatios[k];
 const potential=Math.min(consumption,dead.C);
 // Substrate nutrients are released only in proportion to actual consumption.
 const release=Object.fromEntries(['N','P'].map(k=>[k,dead.C?dead[k]*potential/dead.C:0]));
 const demand=Object.fromEntries(['N','P'].map(k=>[k,plantDemand*plantRatios[k]+potential*yieldFraction*microbialRatios[k]]));
 const factor=Math.min(1,...['N','P'].map(k=>demand[k]>release[k]?mineral[k]/(demand[k]-release[k]):1));
 const consumed=potential*factor;
 const allocation=nutrientCompetition({mineral,plantDemand:plantDemand*factor,microbialDemand:potential*yieldFraction*factor,substrateRelease:{N:release.N*factor,P:release.P*factor},plantRatios,microbialRatios});
 const next={plant:plant-plantDeath+allocation.plantGrowth,microbes:microbes-microbialDeath+allocation.microbialGrowth,detritus:{C:dead.C-consumed,N:dead.N-release.N*factor,P:dead.P-release.P*factor},mineral:allocation.mineral};
 const respiration=consumed-allocation.microbialGrowth;
 const residual={C:plant+microbes+detritus.C+allocation.plantGrowth-respiration-next.plant-next.microbes-next.detritus.C};
 for(const k of ['N','P'])residual[k]=(plant-next.plant)*plantRatios[k]+(microbes-next.microbes)*microbialRatios[k]+detritus[k]-next.detritus[k]+mineral[k]-next.mineral[k];
 return {state:next,factor,assimilation:allocation.plantGrowth,respiration,consumed,residual};
}
