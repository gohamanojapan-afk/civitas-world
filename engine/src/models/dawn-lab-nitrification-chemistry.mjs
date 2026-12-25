import {maintenancePathways} from './dawn-lab-microbial-maintenance-pathways.mjs';
import {allocateResources} from './dawn-lab-resource-allocation.mjs';

// EC-07chem-16b: mol extent internally, kg elemental N and molecular O2/H2O externally.
// Same local compartment and reference area throughout; acidEqMol is a signed boundary
// ledger, NOT aqueous free H+, pH, or an alkalinity capacity. No energy yield calibration.
const N=14.007/1000,O2=2*15.9994/1000,H2O=(2*1.008+15.9994)/1000;
const reactions=[
 {id:'ammonia',oxygenMol:1.5,waterMol:1,acidMol:2},
 {id:'nitrite',oxygenMol:.5,waterMol:0,acidMol:0}
].map(r=>{
 const p=maintenancePathways[r.id];
 return {...r,from:Object.keys(p.inputs).find(k=>k!=='oxygen'),to:Object.keys(p.outputs)[0]};
});
const stockKeys=['ammonium','nitrite','nitrate','oxygen','water'];
const valid=x=>Number.isFinite(x)&&x>=0;

// Demand is requested kg N per step, supplied by the caller's existing kinetics.
// No same-stage reuse of newly generated nitrite, no implicit buffer or water source.
export function nitrificationChemistryStep(s,{ammonia=0,nitrite=0}={}){
 if(!stockKeys.every(k=>valid(s[k]))||!Number.isFinite(s.acidEqMol)||![ammonia,nitrite].every(valid))
  throw RangeError('nitrification chemistry inputs');
 const demands={ammonia,nitrite};
 const stock={ammonium:s.ammonium/N,nitrite:s.nitrite/N,oxygen:s.oxygen/O2};
 const allocation=allocateResources(stock,reactions.map(r=>{
  const mol=demands[r.id]/N;
  return {id:r.id,demand:{[r.from]:mol,oxygen:mol*r.oxygenMol}};
 }));
 const extentMol=Object.fromEntries(allocation.allocations.map(a=>[a.id,a.used[reactions.find(r=>r.id===a.id).from]]));
 const state={...s};
 if(extentMol.ammonia>0)state.ammonium=allocation.remaining.ammonium*N;
 if(extentMol.nitrite>0)state.nitrite=allocation.remaining.nitrite*N;
 if(extentMol.ammonia>0||extentMol.nitrite>0)state.oxygen=allocation.remaining.oxygen*O2;
 let waterProduced=0,acidProducedMol=0;
 for(const r of reactions){
  const mol=extentMol[r.id];
  state[r.to]+=mol*N;
  waterProduced+=mol*r.waterMol*H2O;
  acidProducedMol+=mol*r.acidMol;
 }
 state.water+=waterProduced;
 state.acidEqMol+=acidProducedMol;
 if(!stockKeys.every(k=>valid(state[k]))||!Number.isFinite(state.acidEqMol))throw RangeError('nitrification chemistry overflow');
 return {state,extentMol,waterProduced,acidProducedMol,oxygenUsed:s.oxygen-state.oxygen};
}
