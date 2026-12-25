import {allocateResources} from './dawn-lab-resource-allocation.mjs';
// Neutral 2-oxoglutaric acid and glutamic acid boundary equivalents.
// NH4+ + H+ + 2e- or NH3 + 2H+ + 2e- per mol product; one H2O.
// Carbon skeleton kg elemental C, N stocks kg elemental N, water kg, work kJ.
const C=5*.012011,N=.014007,W=.0180154;
const valid=x=>Number.isFinite(x)&&x>=0;
export function organicNitrogenAssimilationStep(s,{demandNH4=0,demandNH3=0,costKJPerMolN,weights={}}={}){
 const keys=['skeletonC','nh4N','nh3N','organicN','water','electronSupplyMol','protonSupplyMol','workKJ'];
 if(!keys.every(k=>valid(s[k]))||!Number.isFinite(s.acidEqMol)||![demandNH4,demandNH3].every(valid)||!valid(costKJPerMolN)||costKJPerMolN===0)throw RangeError('assimilation inputs');
 const stock={skeletonC:s.skeletonC,nh4N:s.nh4N,nh3N:s.nh3N,electron:s.electronSupplyMol,proton:s.protonSupplyMol,work:s.workKJ};
 const a=allocateResources(stock,[{id:'nh4',weight:weights.nh4??1,demand:{skeletonC:demandNH4*C,nh4N:demandNH4*N,electron:2*demandNH4,proton:demandNH4,work:costKJPerMolN*demandNH4}},{id:'nh3',weight:weights.nh3??1,demand:{skeletonC:demandNH3*C,nh3N:demandNH3*N,electron:2*demandNH3,proton:2*demandNH3,work:costKJPerMolN*demandNH3}}]);
 const rows=Object.fromEntries(a.allocations.map(x=>[x.id,x.used])),nh4=rows.nh4.nh4N/N,nh3=rows.nh3.nh3N/N,q=nh4+nh3;
 const state={...s,skeletonC:a.remaining.skeletonC,nh4N:a.remaining.nh4N,nh3N:a.remaining.nh3N,electronSupplyMol:a.remaining.electron,protonSupplyMol:a.remaining.proton,workKJ:a.remaining.work,organicN:s.organicN+q*N,water:s.water+q*W,acidEqMol:s.acidEqMol-rows.nh4.proton-rows.nh3.proton};
 if(!keys.every(k=>valid(state[k]))||!Number.isFinite(state.acidEqMol))throw RangeError('assimilation overflow');
 return {state,allocation:a,extentMolNH4:nh4,extentMolNH3:nh3,organicCarbonProduced:q*C,waterProduced:q*W};
}
