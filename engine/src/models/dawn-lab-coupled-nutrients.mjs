import {nutrientCompetition} from './dawn-lab-nutrient-competition.mjs';
// Stocks kg element/m2. Fixed organism stoichiometry; detritus composition can vary.
// Turnover precedes simultaneous growth; substrate consumption is scaled with microbial growth.
export function coupledNutrientStep(state,{plantDemand=0,plantDeath=0,microbialDeath=0,consumption=0,yieldFraction=.4,humification=0,humusDecayFraction=0,plantRatios={N:.025,P:.002},microbialRatios={N:.1,P:.01}}={}){
 const valid=v=>Number.isFinite(v)&&v>=0;
 const {plant,microbes,detritus,mineral}=state;
 const humus=state.humus??{C:0,N:0,P:0};
 if(![humification,humusDecayFraction,...Object.values(humus)].every(valid)||humification>1||humusDecayFraction>1)throw RangeError('humus');
 const releasedHumus=Object.fromEntries(['C','N','P'].map(k=>[k,humus[k]*humusDecayFraction]));
 const availableMineral={N:mineral.N+releasedHumus.N,P:mineral.P+releasedHumus.P};
 if(![plantDemand,plantDeath,microbialDeath,consumption,yieldFraction,plant,microbes,...['C','N','P'].map(k=>detritus[k]),mineral.N,mineral.P].every(valid)||plantDeath>plant||microbialDeath>microbes||yieldFraction<=0||yieldFraction>1)throw RangeError('coupled stocks');
 const dead={C:detritus.C+plantDeath+microbialDeath};
 for(const k of ['N','P'])dead[k]=detritus[k]+plantDeath*plantRatios[k]+microbialDeath*microbialRatios[k];
 const potential=Math.min(consumption,dead.C);
 // Substrate nutrients are released only in proportion to actual consumption.
 const release=Object.fromEntries(['N','P'].map(k=>[k,dead.C?dead[k]*potential/dead.C:0]));
 const demand=Object.fromEntries(['N','P'].map(k=>[k,plantDemand*plantRatios[k]+potential*yieldFraction*microbialRatios[k]]));
 const factor=Math.min(1,...['N','P'].map(k=>demand[k]>release[k]*(1-humification)?availableMineral[k]/(demand[k]-release[k]*(1-humification)):1));
 const consumed=potential*factor;
 const allocation=nutrientCompetition({mineral:availableMineral,plantDemand:plantDemand*factor,microbialDemand:potential*yieldFraction*factor,substrateRelease:{N:release.N*factor*(1-humification),P:release.P*factor*(1-humification)},plantRatios,microbialRatios});
 const next={plant:plant-plantDeath+allocation.plantGrowth,microbes:microbes-microbialDeath+allocation.microbialGrowth,detritus:{C:dead.C-consumed,N:dead.N-release.N*factor,P:dead.P-release.P*factor},mineral:allocation.mineral};
 const stabilized={C:(consumed-allocation.microbialGrowth)*humification,N:release.N*factor*humification,P:release.P*factor*humification};
 next.humus=Object.fromEntries(['C','N','P'].map(k=>[k,humus[k]-releasedHumus[k]+stabilized[k]]));
 const respiration=consumed-allocation.microbialGrowth-stabilized.C+releasedHumus.C;
 const residual={C:plant+microbes+detritus.C+allocation.plantGrowth-respiration-next.plant-next.microbes-next.detritus.C+humus.C-next.humus.C};
 for(const k of ['N','P'])residual[k]=(plant-next.plant)*plantRatios[k]+(microbes-next.microbes)*microbialRatios[k]+detritus[k]-next.detritus[k]+mineral[k]-next.mineral[k]+humus[k]-next.humus[k];
 return {state:next,factor,assimilation:allocation.plantGrowth,respiration,consumed,residual};
}
