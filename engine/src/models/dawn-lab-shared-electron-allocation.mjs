import {allocateResources} from './dawn-lab-resource-allocation.mjs';
// Reservation only: does not mutate physical stocks or create products.
// Requests in mol O2, mol nitrate-N and mol N2; work costs in kJ/mol.
const O=.0319988,N=.014007;
const valid=x=>Number.isFinite(x)&&x>=0;
export function sharedElectronAllocation(s,{oxygen=0,nitrate=0,fixation=0,costKJPerMolN,costKJPerMolN2,weights={}}={}){
 const stock={oxygen:s.oxygen,nitrate:s.nitrate,n2:s.n2,electron:s.electronSupplyMol,proton:s.protonSupplyMol,work:s.workKJ};
 if(!Object.values(stock).every(valid)||![oxygen,nitrate,fixation].every(valid)||![costKJPerMolN,costKJPerMolN2].every(x=>valid(x)&&x>0))throw RangeError('shared electron inputs');
 return allocateResources(stock,[
 {id:'oxygen',weight:weights.oxygen??1,demand:{oxygen:oxygen*O,electron:4*oxygen,proton:4*oxygen}},
 {id:'nitrate',weight:weights.nitrate??1,demand:{nitrate:nitrate*N,electron:8*nitrate,proton:10*nitrate,work:nitrate*costKJPerMolN}},
 {id:'fixation',weight:weights.fixation??1,demand:{n2:fixation*2*N,electron:8*fixation,proton:8*fixation,work:fixation*costKJPerMolN2}}
 ]);
}
