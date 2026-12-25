import {allocateResources} from './dawn-lab-resource-allocation.mjs';
// Intact glutamic-acid and phosphate ownership transfer, not protein synthesis.
// N and P stocks kg elemental; work kJ; extent mol glutamate.
const N=.014007,C=5*.012011;
const valid=x=>Number.isFinite(x)&&x>=0;
export function biomassPrecursorTransferStep(s,{demandMol=0,pPerMol,costKJPerMol}={}){
 const keys=['organicN','biomassOrganicN','phosphateP','biomassAssociatedP','workKJ'];
 if(!keys.every(k=>valid(s[k]))||![demandMol,pPerMol,costKJPerMol].every(valid)||pPerMol===0||costKJPerMol===0)throw RangeError('precursor transfer inputs');
 const stock={organicN:s.organicN,phosphateP:s.phosphateP,workKJ:s.workKJ};
 const q=Math.min(demandMol,stock.organicN/N,stock.phosphateP/pPerMol,stock.workKJ/costKJPerMol);
 const allocation=allocateResources(stock,[{id:'precursor',demand:{organicN:q*N,phosphateP:q*pPerMol,workKJ:q*costKJPerMol}}]);
 const used=allocation.allocations[0].used,extentMol=used.organicN/N;
 const state={...s,...allocation.remaining,biomassOrganicN:s.biomassOrganicN+used.organicN,biomassAssociatedP:s.biomassAssociatedP+used.phosphateP};
 if(!keys.every(k=>valid(state[k])))throw RangeError('precursor transfer overflow');
 return {state,allocation,extentMol,organicCarbonTransferred:C*extentMol,phosphateTransferred:used.phosphateP,workUsedKJ:used.workKJ};
}
