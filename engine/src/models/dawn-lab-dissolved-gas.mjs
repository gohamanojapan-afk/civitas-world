// Gas and dissolved stocks kg; volumes m3; temperature fixed at 20 C.
// Approximate dimensionless water/gas concentration ratios at dilute equilibrium.
// CO2 represents molecular dissolved CO2 only, not bicarbonate or carbonate.
export const gasWaterRatio={N2:.016,O2:.032,CO2:.83,Ar:.035};
export function dissolvedGasStep(gas,water,{gasVolume,waterVolume,dt,rate=365}={}){
 const keys=Object.keys(gasWaterRatio);
 if(![gasVolume,waterVolume,dt,rate,...keys.flatMap(k=>[gas[k],water[k]])].every(v=>Number.isFinite(v)&&v>=0)||!dt)throw RangeError('dissolved gas inputs');
 const nextGas={...gas},nextWater={...water},flux={};
 const fraction=-Math.expm1(-rate*dt);
 for(const k of keys){
  const total=gas[k]+water[k],capacity=gasWaterRatio[k]*waterVolume;
  // No phase interface at zero volume: preserve inventory pending explicit transport.
  const target=gasVolume&&waterVolume?total*capacity/(gasVolume+capacity):water[k];
  flux[k]=(target-water[k])*fraction;
  nextWater[k]=water[k]+flux[k];nextGas[k]=gas[k]-flux[k];
 }
 return {gas:nextGas,water:nextWater,flux};
}
