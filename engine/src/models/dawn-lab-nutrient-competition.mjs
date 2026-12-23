// Carbon demands in kg C/m2; mineral stocks in kg element/m2.
// Organic substrate nutrient release is explicit; unused mineral remains available.
export function nutrientCompetition({mineral,plantDemand,microbialDemand,substrateRelease={N:0,P:0},plantRatios={N:.025,P:.002},microbialRatios={N:.1,P:.01}}){
 const valid=v=>Number.isFinite(v)&&v>=0;
 if(![plantDemand,microbialDemand].every(valid))throw RangeError('growth demand');
 const keys=['N','P'],available={},demand={};
 for(const k of keys){
  if(![mineral[k],substrateRelease[k],plantRatios[k],microbialRatios[k]].every(valid)||plantRatios[k]<=0||microbialRatios[k]<=0)throw RangeError('nutrient input');
  available[k]=mineral[k]+substrateRelease[k];
  demand[k]=plantDemand*plantRatios[k]+microbialDemand*microbialRatios[k];
 }
 // Progressive filling: equal fractional progress until a shared element is exhausted.
 const factor=Math.min(1,...keys.map(k=>demand[k]?available[k]/demand[k]:1));
 const plantGrowth=plantDemand*factor,microbialGrowth=microbialDemand*factor;
 const remaining={},plantUptake={},microbialUptake={},residual={};
 for(const k of keys){
  plantUptake[k]=plantGrowth*plantRatios[k];
  microbialUptake[k]=microbialGrowth*microbialRatios[k];
  remaining[k]=Math.max(0,available[k]-plantUptake[k]-microbialUptake[k]);
  residual[k]=available[k]-plantUptake[k]-microbialUptake[k]-remaining[k];
 }
 return {plantGrowth,microbialGrowth,factor,mineral:remaining,plantUptake,microbialUptake,residual};
}
