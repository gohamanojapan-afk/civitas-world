import {allocateResources} from './dawn-lab-resource-allocation.mjs';
// Explicit CH2O only. kg elemental C/N, kg molecular water, mol acid boundary.
const N=14.007/1000,C=12.011/1000,W=(2*1.008+15.9994)/1000;
const keys=['fuelC','nitrate','n2','co2C','water'];
const valid=x=>Number.isFinite(x)&&x>=0;
export function denitrificationChemistryStep(s,{demand=0,protonBoundary}={}){
 if(protonBoundary!=='prescribed'||!keys.every(k=>valid(s[k]))||!Number.isFinite(s.acidEqMol)||!valid(demand))throw RangeError('denitrification chemistry inputs');
 const mol=demand/N;
 const a=allocateResources({fuel:s.fuelC/C,nitrate:s.nitrate/N},[{id:'denitrification',demand:{fuel:1.25*mol,nitrate:mol}}]);
 const q=a.allocations[0].used.nitrate;
 const carbonUsed=1.25*q*C,waterProduced=1.75*q*W;
 const state={...s};
 if(q>0){state.fuelC=a.remaining.fuel*C;state.nitrate=a.remaining.nitrate*N;state.n2+=q*N;state.co2C+=carbonUsed;state.water+=waterProduced;state.acidEqMol-=q;}
 if(!keys.every(k=>valid(state[k]))||!Number.isFinite(state.acidEqMol))throw RangeError('denitrification chemistry overflow');
 return {state,extentMol:q,carbonUsed,waterProduced,acidConsumedMol:q};
}
