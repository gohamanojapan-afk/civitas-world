import {carbonSkeletonSynthesisStep} from '../engine/src/models/dawn-lab-carbon-skeleton-synthesis.mjs';
import {organicNitrogenAssimilationStep} from '../engine/src/models/dawn-lab-organic-nitrogen-assimilation.mjs';
import {biomassPrecursorTransferStep} from '../engine/src/models/dawn-lab-biomass-precursor-transfer.mjs';
const c=.012011,n=.014007,w=.0180154,p=.030973762;
let count=0,max=0;
function check(a,b){const d=Math.abs(a-b);max=Math.max(max,d);if(!(d<=1e-10))throw Error('residual '+d)}
function ledger(s){const f=s.fuelC/c,k=s.skeletonC/(5*c),g=(s.organicN+s.biomassOrganicN)/n,a=s.nh4N/n,b=s.nh3N/n,v=s.water/w,d=s.co2C/c;return [f+5*k+5*g+d,2*f+6*k+9*g+4*a+3*b+2*v+s.protonSupplyMol,f+5*k+4*g+v+2*d,a+b+g,(s.phosphateP+s.biomassAssociatedP)/p,a+s.protonSupplyMol-s.electronSupplyMol]}
for(const fuel of [0,1,3])for(const nitrogen of [0,1,3])for(const work of [0,2,20])for(const phosphate of [0,1,3])for(const mode of [0,1,2]){
const s={fuelC:6*c*fuel,skeletonC:0,co2C:0,water:3*w,nh4N:mode===1?0:n*nitrogen,nh3N:mode===0?0:n*nitrogen,organicN:0,biomassOrganicN:0,phosphateP:.003*phosphate,biomassAssociatedP:0,electronSupplyMol:0,protonSupplyMol:0,acidEqMol:0,workKJ:work};
const a=carbonSkeletonSynthesisStep(s,{demand:3,costKJPerMolSkeleton:1,electronCapacityMol:24,protonCapacityMol:24});
const b=organicNitrogenAssimilationStep(a.state,{demandNH4:3,demandNH3:3,costKJPerMolN:1});
const d=biomassPrecursorTransferStep(b.state,{demandMol:3,pPerMol:.003,costKJPerMol:1});
for(const t of [a.state,b.state,d.state]){ledger(s).forEach((x,i)=>check(x,ledger(t)[i]));if(Object.entries(t).some(([k,v])=>k!=='acidEqMol'&&v<0))throw Error('negative')}
check(s.workKJ-d.state.workKJ,a.workUsedKJ+b.allocation.allocations.reduce((x,y)=>x+y.used.work,0)+d.workUsedKJ);
check(d.state.water,b.state.water);check(d.state.fuelC,b.state.fuelC);check(d.state.skeletonC,b.state.skeletonC);count++;
}
console.log({count,max});
