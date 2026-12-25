import {allocateResources} from './dawn-lab-resource-allocation.mjs';
// Lumped neutral net material reaction, not mechanistic urea cycle.
// kg elemental N/C, kg molecular water, kJ caller-provided chemical work.
const N=.014007,C=.012011,W=.0180154;
const keys=['ammoniacalN','inorganicC','ureaN','water','workKJ'];
const valid=x=>Number.isFinite(x)&&x>=0;
export function ureaSynthesisChemistryStep(s,{demand=0,costKJPerMol}={}){
 if(!keys.every(k=>valid(s[k]))||!valid(demand)||!valid(costKJPerMol)||costKJPerMol===0)throw RangeError('urea synthesis inputs');
 const q=demand/(2*N);
 const a=allocateResources({nitrogen:s.ammoniacalN/(2*N),carbon:s.inorganicC/C,work:s.workKJ},[{id:'urea',demand:{nitrogen:q,carbon:q,work:q*costKJPerMol}}]);
 const mol=a.allocations[0].used.nitrogen,workUsed=a.allocations[0].used.work;
 const state={...s};
 if(mol>0){state.ammoniacalN=a.remaining.nitrogen*2*N;state.inorganicC=a.remaining.carbon*C;state.ureaN+=mol*2*N;state.water+=mol*W;state.workKJ=a.remaining.work;}
 if(!keys.every(k=>valid(state[k])))throw RangeError('urea synthesis overflow');
 return {state,extentMol:mol,waterProduced:mol*W,workUsed};
}
