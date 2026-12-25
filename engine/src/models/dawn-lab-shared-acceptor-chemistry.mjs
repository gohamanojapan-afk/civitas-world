import {sharedElectronAllocation} from './dawn-lab-shared-electron-allocation.mjs';
import {oxygenReductionChemistryStep} from './dawn-lab-oxygen-reduction-chemistry.mjs';
import {nitrateReductionChemistryStep} from './dawn-lab-nitrate-reduction-chemistry.mjs';
import {nitrogenFixationChemistryStep} from './dawn-lab-nitrogen-fixation-chemistry.mjs';
const O=.0319988,N=.014007;
const valid=x=>Number.isFinite(x)&&x>=0;
export function sharedAcceptorChemistryStep(s,options={}){
 const keys=['oxygen','nitrate','n2','electronSupplyMol','protonSupplyMol','workKJ','water','ammoniacalN','hydrogen'];
 if(!keys.every(k=>valid(s[k]))||!Number.isFinite(s.acidEqMol))throw RangeError('shared acceptor state');
 const reservation=sharedElectronAllocation(s,options);
 const rows=Object.fromEntries(reservation.allocations.map(x=>[x.id,x.used]));
 const local=u=>({electronSupplyMol:u.electron,protonSupplyMol:u.proton,workKJ:u.work,acidEqMol:0});
 const o=oxygenReductionChemistryStep({...local(rows.oxygen),oxygen:rows.oxygen.oxygen,water:0},{demandMolO2:rows.oxygen.oxygen/O});
 const n=nitrateReductionChemistryStep({...local(rows.nitrate),nitrate:rows.nitrate.nitrate,water:0,ammoniacalN:0},{demand:rows.nitrate.nitrate,costKJPerMolN:options.costKJPerMolN});
 const f=nitrogenFixationChemistryStep({...local(rows.fixation),n2:rows.fixation.n2,ammoniacalN:0,hydrogen:0},{demand:rows.fixation.n2,costKJPerMolN2:options.costKJPerMolN2});
 const actual={oxygen:{oxygen:o.oxygenUsed,electron:o.electronsUsed,proton:o.protonsUsed},nitrate:{nitrate:n.extentMolN*N,electron:n.electronsUsed,proton:n.protonsUsed,work:n.workUsed},fixation:{n2:f.extentMolN2*2*N,electron:f.electronsUsed,proton:f.protonsUsed,work:f.workUsed}};
 for(const [id,used] of Object.entries(actual))for(const [k,v] of Object.entries(used))if(!valid(v)||v>rows[id][k]+1e-10)throw RangeError('reservation exceeded');
 const sum=k=>Object.values(actual).reduce((a,u)=>a+(u[k]??0),0);
 const state={...s};
 for(const [k,v] of Object.entries({oxygen:'oxygen',nitrate:'nitrate',n2:'n2',electronSupplyMol:'electron',protonSupplyMol:'proton',workKJ:'work'})){
 const left=s[k]-sum(v);if(left< -1e-10)throw RangeError('shared stock exceeded');state[k]=Math.max(0,left);
 }
 state.water+=o.waterProduced+n.waterProduced;
 state.ammoniacalN+=n.state.ammoniacalN+f.state.ammoniacalN;
 state.hydrogen+=f.hydrogenProduced;
 state.acidEqMol-=sum('proton');
 if(!keys.every(k=>valid(state[k]))||!Number.isFinite(state.acidEqMol))throw RangeError('shared acceptor overflow');
 return {state,reservation,actual,extents:{oxygen:o.extentMolO2,nitrate:n.extentMolN,fixation:f.extentMolN2}};
}
