import {allocateResources} from './dawn-lab-resource-allocation.mjs';
import {ecSpecies} from './dawn-lab-ec-collection.mjs';
// Level 0: tracked C and molecular O2 only; no chemical water or full heat balance.
export const oxidation=Object.freeze({oxygenPerC:31.9988/12.011,energyPerC:39000});
const valid=x=>Number.isFinite(x)&&x>=0;
export function processEC(resources,ec,{dt,strength=1,rate=4,efficiency=.3}){
 const waste={...ec.waste},product={...ec.product};
 if(![dt,strength,rate,efficiency,ec.capacity,resources.oxygen].every(valid)||strength>1||efficiency>1)throw RangeError('EC parameters');
 for(const pool of [waste,product])for(const [id,v] of Object.entries(pool))if(!Object.hasOwn(ecSpecies,id)||!valid(v))throw RangeError('EC stock');
 if([...Object.values(waste),...Object.values(product)].reduce((a,b)=>a+b,0)>ec.capacity+1e-12)throw RangeError('capacity');
 const stock={carbon:waste.labileC??0,oxygen:resources.oxygen};
 const q=stock.carbon*(-Math.expm1(-rate*strength*dt));
 const a=allocateResources(stock,[{id:'oxidation',demand:{carbon:q,oxygen:q*oxidation.oxygenPerC}}]);
 const {carbon,oxygen}=a.allocations[0].used;
 waste.labileC=a.remaining.carbon;product.co2=(product.co2??0)+carbon;
 const released=carbon*oxidation.energyPerC,available=released*efficiency;
 return {resources:{...resources,oxygen:a.remaining.oxygen},ec:{...ec,waste,product},carbon,oxygen,energy:{released,available,used:0,dissipated:released}};
}
// Generic work-budget allocator; callers must supply actual reaction bundles.
// No physical endergonic reaction is enabled yet.
export function allocateECWork(stock,requests,available){
 if(!valid(available)||Object.hasOwn(stock,'energy'))throw RangeError('energy');
 return allocateResources({...stock,energy:available},requests);
}
