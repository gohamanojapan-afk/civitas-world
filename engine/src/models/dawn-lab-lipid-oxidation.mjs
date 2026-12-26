import {allocateResources} from './dawn-lab-resource-allocation.mjs';
// Explicit tripalmitin only; kg elemental C, molecular O2/H2O kg.
export const lipidOxidation=Object.freeze({oxygenPerC:72.5*.0319988/(51*.012011),waterPerC:49*.0180154/(51*.012011)});
export function lipidOxidationStep(s,{demand=0}={}){
 const keys=['lipidC','oxygen','co2C','water'],valid=x=>Number.isFinite(x)&&x>=0;
 if(!keys.every(k=>valid(s[k]))||!valid(demand))throw RangeError('lipid oxidation inputs');
 const q=Math.min(demand,s.lipidC,s.oxygen/lipidOxidation.oxygenPerC);
 const allocation=allocateResources({lipidC:s.lipidC,oxygen:s.oxygen},[{id:'lipid',demand:{lipidC:q,oxygen:q*lipidOxidation.oxygenPerC}}]);
 const used=allocation.allocations[0].used,water=used.lipidC*lipidOxidation.waterPerC;
 const state={...s,...allocation.remaining,co2C:s.co2C+used.lipidC,water:s.water+water};
 if(!keys.every(k=>valid(state[k])))throw RangeError('lipid oxidation overflow');
 return {state,allocation,carbon:used.lipidC,oxygen:used.oxygen,water};
}
