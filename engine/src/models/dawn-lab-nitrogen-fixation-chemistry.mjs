import {allocateResources} from './dawn-lab-resource-allocation.mjs';
// Nitrogenase half-reaction only. kg elemental N, kg molecular H2, mol boundary equivalents, kJ work.
const N=.014007,H2=.002016;
const keys=['n2','ammoniacalN','hydrogen','electronSupplyMol','protonSupplyMol','workKJ'];
const valid=x=>Number.isFinite(x)&&x>=0;
export function nitrogenFixationChemistryStep(s,{demand=0,costKJPerMolN2}={}){
 if(!keys.every(k=>valid(s[k]))||!Number.isFinite(s.acidEqMol)||!valid(demand)||!valid(costKJPerMolN2)||costKJPerMolN2===0)throw RangeError('fixation chemistry inputs');
 const q=demand/(2*N);
 const a=allocateResources({n2:s.n2/(2*N),electron:s.electronSupplyMol,proton:s.protonSupplyMol,work:s.workKJ},[{id:'fixation',demand:{n2:q,electron:8*q,proton:8*q,work:q*costKJPerMolN2}}]);
 const u=a.allocations[0].used,mol=u.n2,state={...s};
 if(mol>0){state.n2=a.remaining.n2*2*N;state.ammoniacalN+=mol*2*N;state.hydrogen+=mol*H2;state.electronSupplyMol=a.remaining.electron;state.protonSupplyMol=a.remaining.proton;state.acidEqMol-=u.proton;state.workKJ=a.remaining.work;}
 if(!keys.every(k=>valid(state[k]))||!Number.isFinite(state.acidEqMol))throw RangeError('fixation chemistry overflow');
 return {state,extentMolN2:mol,electronsUsed:u.electron,protonsUsed:u.proton,workUsed:u.work,hydrogenProduced:mol*H2};
}
