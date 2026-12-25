import {allocateResources} from './dawn-lab-resource-allocation.mjs';
// CH2O-equivalent fuel: kg elemental C; bound H and O implicit in that fuel ONLY.
// All masses in consistent kg (or kg/m²), energy in kJ (or kJ/m²).
// CO2 ledger is kg C, O2 and H2O are molecular mass. Rounded atomic masses.
export const oxidation=Object.freeze({oxygenPerC:31.9988/12.011,energyPerC:39000});
export const carbohydrate=Object.freeze({
 hydrogenPerC:2.016/12.011, boundOxygenPerC:15.9994/12.011,
 waterPerC:(2.016+15.9994)/12.011, co2MassPerC:1+oxidation.oxygenPerC
});
const valid=x=>Number.isFinite(x)&&x>=0;
// Provisional energy proxy (liquid product water); no ATP molecular inventory.
export function oxidationEnergy(carbon,{efficiency=.3,workDemand=0}={}){
 if(![carbon,efficiency,workDemand].every(valid)||efficiency>1)throw RangeError('oxidation energy');
 const released=carbon*oxidation.energyPerC,available=released*efficiency;
 if(!valid(released))throw RangeError('oxidation energy overflow');
 const used=Math.min(available,workDemand);
 return {released,available,used,dissipated:released-used};
}
// Explicit opt-in substrate contract; do NOT pass generic C or add water to legacy pools.
export function carbohydrateOxidationStep(s,{demand,efficiency=.3,workDemand=0}){
 const keys=['fuelC','oxygen','co2C','water'];
 if(!keys.every(k=>valid(s[k]))||!valid(demand))throw RangeError('oxidation stocks');
 const q=Math.min(demand,s.fuelC);
 const a=allocateResources({carbon:s.fuelC,oxygen:s.oxygen},[{id:'oxidation',demand:{carbon:q,oxygen:q*oxidation.oxygenPerC}}]);
 const {carbon,oxygen}=a.allocations[0].used;
 const water=carbon*carbohydrate.waterPerC;
 const state={...s,fuelC:a.remaining.carbon,oxygen:a.remaining.oxygen,co2C:s.co2C+carbon,water:s.water+water};
 if(!keys.every(k=>valid(state[k])))throw RangeError('oxidation stock overflow');
 return {state,carbon,oxygen,water,energy:oxidationEnergy(carbon,{efficiency,workDemand})};
}

// Reverse CH2O reaction, explicit finite water and external usable light budget.
export function carbohydratePhotosynthesisStep(s,{demand,lightEnergy}){
 const keys=['fuelC','oxygen','co2C','water'];
 if(!keys.every(k=>valid(s[k]))||![demand,lightEnergy].every(valid))throw RangeError('photosynthesis stocks');
 const carbon=Math.min(demand,s.co2C,s.water/carbohydrate.waterPerC,lightEnergy/oxidation.energyPerC);
 const water=carbon*carbohydrate.waterPerC,oxygen=carbon*oxidation.oxygenPerC,stored=carbon*oxidation.energyPerC;
 const state={...s,fuelC:s.fuelC+carbon,oxygen:s.oxygen+oxygen,co2C:Math.max(0,s.co2C-carbon),water:Math.max(0,s.water-water)};
 if(!keys.every(k=>valid(state[k])))throw RangeError('photosynthesis overflow');
 return {state,carbon,water,oxygen,stored,unusedLight:Math.max(0,lightEnergy-stored)};
}
