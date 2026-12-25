import {allocateResources} from './dawn-lab-resource-allocation.mjs';
// NO3- + 10 H+ + 8 e- -> NH4+ + 3 H2O.
// kg elemental N, kg molecular water, mol boundary equivalents, kJ work.
// Reduced N is not organic biomass. acidEqMol is a signed ledger, not pH.
const N=.014007,H2O=(2*1.008+15.9994)/1000;
const keys=['nitrate','ammoniacalN','water','electronSupplyMol','protonSupplyMol','workKJ'];
const valid=x=>Number.isFinite(x)&&x>=0;
export function nitrateReductionChemistryStep(s,{demand=0,costKJPerMolN}={}){
 if(!keys.every(k=>valid(s[k]))||!Number.isFinite(s.acidEqMol)||!valid(demand)||!valid(costKJPerMolN)||costKJPerMolN===0)throw RangeError('nitrate reduction chemistry inputs');
 const q=demand/N;
 const a=allocateResources({nitrate:s.nitrate/N,electron:s.electronSupplyMol,proton:s.protonSupplyMol,work:s.workKJ},[{id:'reduction',demand:{nitrate:q,electron:8*q,proton:10*q,work:q*costKJPerMolN}}]);
 const u=a.allocations[0].used,mol=u.nitrate,state={...s},waterProduced=3*mol*H2O;
 if(mol>0){state.nitrate=a.remaining.nitrate*N;state.ammoniacalN+=mol*N;state.water+=waterProduced;state.electronSupplyMol=a.remaining.electron;state.protonSupplyMol=a.remaining.proton;state.acidEqMol-=u.proton;state.workKJ=a.remaining.work;}
 if(!keys.every(k=>valid(state[k]))||!Number.isFinite(state.acidEqMol))throw RangeError('nitrate reduction chemistry overflow');
 return {state,extentMolN:mol,electronsUsed:u.electron,protonsUsed:u.proton,workUsed:u.work,waterProduced};
}
