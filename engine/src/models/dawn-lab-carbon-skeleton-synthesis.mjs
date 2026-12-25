import {allocateResources} from './dawn-lab-resource-allocation.mjs';
import {carbohydrate} from './dawn-lab-carbon-oxidation.mjs';

// Opt-in lumped boundary, not calibrated TCA kinetics:
// 6 CH2O + H2O -> C5H6O5 + CO2 + 8 H+ + 8 e-.
// C pools kg elemental C, water kg molecular, equivalents mol, work kJ.
// acidEqMol is a diagnostic ledger, not an additional proton stock.
const C=.012011,W=carbohydrate.waterPerC*C;
const valid=x=>Number.isFinite(x)&&x>=0;
export function carbonSkeletonSynthesisStep(s,{demand=0,costKJPerMolSkeleton,electronCapacityMol,protonCapacityMol}={}){
 const keys=['fuelC','skeletonC','co2C','water','electronSupplyMol','protonSupplyMol','workKJ'];
 if(!keys.every(k=>valid(s[k]))||!Number.isFinite(s.acidEqMol)||![demand,costKJPerMolSkeleton,electronCapacityMol,protonCapacityMol].every(valid)||costKJPerMolSkeleton===0||electronCapacityMol<s.electronSupplyMol||protonCapacityMol<s.protonSupplyMol)throw RangeError('skeleton synthesis inputs');
 const stock={fuelC:s.fuelC,water:s.water,workKJ:s.workKJ,electronHeadroom:electronCapacityMol-s.electronSupplyMol,protonHeadroom:protonCapacityMol-s.protonSupplyMol};
 // Prebound extent to avoid overflow when constructing coupled requests.
 const q=Math.min(demand,stock.fuelC/(6*C),stock.water/W,stock.workKJ/costKJPerMolSkeleton,stock.electronHeadroom/8,stock.protonHeadroom/8);
 const allocation=allocateResources(stock,[{id:'skeleton',demand:{fuelC:q*6*C,water:q*W,workKJ:q*costKJPerMolSkeleton,electronHeadroom:8*q,protonHeadroom:8*q}}]);
 const used=allocation.allocations[0].used,extentMol=used.electronHeadroom/8;
 const state={...s,fuelC:allocation.remaining.fuelC,water:allocation.remaining.water,workKJ:allocation.remaining.workKJ,skeletonC:s.skeletonC+5*C*extentMol,co2C:s.co2C+C*extentMol,electronSupplyMol:Math.min(electronCapacityMol,s.electronSupplyMol+used.electronHeadroom),protonSupplyMol:Math.min(protonCapacityMol,s.protonSupplyMol+used.protonHeadroom),acidEqMol:s.acidEqMol+used.protonHeadroom};
 if(!keys.every(k=>valid(state[k]))||!Number.isFinite(state.acidEqMol))throw RangeError('skeleton synthesis overflow');
 return {state,allocation,extentMol,skeletonCarbonProduced:5*C*extentMol,co2CarbonProduced:C*extentMol,waterConsumed:used.water,workUsedKJ:used.workKJ,electronProducedMol:used.electronHeadroom,protonProducedMol:used.protonHeadroom};
}
