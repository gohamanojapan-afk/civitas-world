import {allocateResources} from './dawn-lab-resource-allocation.mjs';
// O2 + 4 H+ + 4 e- -> 2 H2O. Boundary equivalents, not free aqueous particles.
// Molecular stocks kg, equivalents mol; no isolated half-reaction energy credit.
const O2=.0319988,W=.0180154;
const keys=['oxygen','water','electronSupplyMol','protonSupplyMol'];
const valid=x=>Number.isFinite(x)&&x>=0;
export function oxygenReductionChemistryStep(s,{demandMolO2=0}={}){
 if(!keys.every(k=>valid(s[k]))||!Number.isFinite(s.acidEqMol)||!valid(demandMolO2))throw RangeError('oxygen reduction inputs');
 const q=Math.min(demandMolO2,s.oxygen/O2,s.electronSupplyMol/4,s.protonSupplyMol/4);
 const a=allocateResources({oxygen:s.oxygen,electrons:s.electronSupplyMol,protons:s.protonSupplyMol},[{id:'oxygenReduction',demand:{oxygen:q*O2,electrons:4*q,protons:4*q}}]);
 const u=a.allocations[0].used,extent=u.oxygen/O2,water=2*W*extent,state={...s};
 if(extent>0){state.oxygen=a.remaining.oxygen;state.electronSupplyMol=a.remaining.electrons;state.protonSupplyMol=a.remaining.protons;state.water+=water;state.acidEqMol-=u.protons;}
 if(!keys.every(k=>valid(state[k]))||!Number.isFinite(state.acidEqMol))throw RangeError('oxygen reduction overflow');
 return {state,extentMolO2:extent,oxygenUsed:u.oxygen,electronsUsed:u.electrons,protonsUsed:u.protons,waterProduced:water};
}
