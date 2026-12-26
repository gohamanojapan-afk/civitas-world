import {allocateResources} from './dawn-lab-resource-allocation.mjs';
import {carbohydrateOxidationStep,oxidation} from './dawn-lab-carbon-oxidation.mjs';
import {lipidOxidationStep,lipidOxidation} from './dawn-lab-lipid-oxidation.mjs';
import {glutamateOxidationStep} from './dawn-lab-glutamate-oxidation.mjs';
export function sharedOxidationStep(s,{fuelDemand=0,lipidDemand=0,glutamateDemandMol=0,weights={},efficiency=.3,workDemand=0}={}){
 const valid=x=>Number.isFinite(x)&&x>=0,keys=['fuelC','lipidC','organicN','oxygen','co2C','water','nh3N'];
 if(!keys.every(k=>valid(s[k]))||![fuelDemand,lipidDemand,glutamateDemandMol].every(valid))throw RangeError('shared oxidation inputs');
 const f=Math.min(s.fuelC,fuelDemand),l=Math.min(s.lipidC,lipidDemand),g=Math.min(s.organicN/.014007,glutamateDemandMol);
 const allocation=allocateResources({fuelC:s.fuelC,lipidC:s.lipidC,organicN:s.organicN,oxygen:s.oxygen},[
 {id:'fuel',weight:weights.fuel??1,demand:{fuelC:f,oxygen:f*oxidation.oxygenPerC}},
 {id:'lipid',weight:weights.lipid??1,demand:{lipidC:l,oxygen:l*lipidOxidation.oxygenPerC}},
 {id:'glutamate',weight:weights.glutamate??1,demand:{organicN:g*.014007,oxygen:g*4.5*.0319988}}]);
 const u=Object.fromEntries(allocation.allocations.map(x=>[x.id,x.used]));
 const a=carbohydrateOxidationStep({...s,oxygen:u.fuel.oxygen},{demand:u.fuel.fuelC,efficiency,workDemand});
 const c=lipidOxidationStep({...s,oxygen:u.lipid.oxygen},{demand:u.lipid.lipidC});
 const d=glutamateOxidationStep({...s,oxygen:u.glutamate.oxygen},{demandMol:u.glutamate.organicN/.014007});
 const oxygen=allocation.remaining.oxygen+a.state.oxygen+c.state.oxygen+d.state.oxygen;
 const state={...s,fuelC:a.state.fuelC,lipidC:c.state.lipidC,organicN:d.state.organicN,oxygen,co2C:s.co2C+a.carbon+c.carbon+d.extentMol*5*.012011,water:s.water+a.water+c.water+d.waterProduced,nh3N:d.state.nh3N};
 if(!keys.every(k=>valid(state[k])))throw RangeError('shared oxidation overflow');
 return {state,allocation,carbohydrate:a,lipid:c,glutamate:d,energy:a.energy};
}
