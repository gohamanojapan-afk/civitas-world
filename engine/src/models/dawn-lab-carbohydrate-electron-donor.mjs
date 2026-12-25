import {allocateResources} from './dawn-lab-resource-allocation.mjs';
import {carbohydrate} from './dawn-lab-carbon-oxidation.mjs';
// CH2O + H2O -> CO2 + 4 H+ + 4 e-.
// Explicit CH2O fuel only; kg C, kg molecular water, mol boundary equivalents.
// No energy credit: an acceptor and energy contract are required.
const C=.012011;
const keys=['fuelC','water','co2C','electronSupplyMol','protonSupplyMol'];
const valid=x=>Number.isFinite(x)&&x>=0;
export function carbohydrateElectronDonorStep(s,{demand=0}={}){
 if(!keys.every(k=>valid(s[k]))||!Number.isFinite(s.acidEqMol)||!valid(demand))throw RangeError('electron donor inputs');
 const q=Math.min(demand,s.fuelC);
 const a=allocateResources({carbon:s.fuelC,water:s.water},[{id:'donor',demand:{carbon:q,water:q*carbohydrate.waterPerC}}]);
 const u=a.allocations[0].used,mol=u.carbon/C,equivalents=4*mol,state={...s};
 if(mol>0){state.fuelC=a.remaining.carbon;state.water=a.remaining.water;state.co2C+=u.carbon;state.electronSupplyMol+=equivalents;state.protonSupplyMol+=equivalents;state.acidEqMol+=equivalents;}
 if(!keys.every(k=>valid(state[k]))||!Number.isFinite(state.acidEqMol))throw RangeError('electron donor overflow');
 return {state,extentMolC:mol,carbonUsed:u.carbon,waterUsed:u.water,electronsProduced:equivalents,protonsProduced:equivalents};
}
