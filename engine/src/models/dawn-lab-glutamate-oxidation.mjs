import {allocateResources} from './dawn-lab-resource-allocation.mjs';
// Neutral glutamic acid equivalent; N and CO2 stocks kg elemental, O2/H2O kg molecular.
const N=.014007,C=5*.012011,O=4.5*.0319988,W=3*.0180154;
export function glutamateOxidationStep(s,{demandMol=0}={}){
 const keys=['organicN','nh3N','oxygen','co2C','water'],valid=x=>Number.isFinite(x)&&x>=0;
 if(!keys.every(k=>valid(s[k]))||!valid(demandMol))throw RangeError('glutamate oxidation inputs');
 const q=Math.min(demandMol,s.organicN/N,s.oxygen/O);
 const allocation=allocateResources({organicN:s.organicN,oxygen:s.oxygen},[{id:'glutamate',demand:{organicN:q*N,oxygen:q*O}}]);
 const u=allocation.allocations[0].used,extentMol=u.organicN/N;
 const state={...s,...allocation.remaining,nh3N:s.nh3N+u.organicN,co2C:s.co2C+extentMol*C,water:s.water+extentMol*W};
 if(!keys.every(k=>valid(state[k])))throw RangeError('glutamate oxidation overflow');
 return {state,allocation,extentMol,waterProduced:extentMol*W};
}
