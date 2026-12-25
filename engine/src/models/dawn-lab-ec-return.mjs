import {ecSpecies} from './dawn-lab-ec-collection.mjs';
// Local passive return only; no spatial transport or work cost at Level 0.
const valid=x=>Number.isFinite(x)&&x>=0;
const allowed=new Set(['co2','ammonium','nitrate','phosphate']);
export function returnEC(resources,ec,{dt,strength=1,rules={}}){
 if(!valid(dt)||!valid(strength)||strength>1||!valid(ec.capacity))throw RangeError('EC parameters');
 const waste={...ec.waste},product={...ec.product},next={...resources},returned={};
 for(const pool of [waste,product])for(const [id,v] of Object.entries(pool))if(!Object.hasOwn(ecSpecies,id)||!valid(v))throw RangeError('stock');
 if([...Object.values(waste),...Object.values(product)].reduce((a,b)=>a+b,0)>ec.capacity+1e-12)throw RangeError('capacity');
 for(const id of Object.keys(rules).sort()){
  if(!allowed.has(id)||!valid(resources[id]))throw RangeError('return destination');
  const {threshold,width,rate,ceiling}=rules[id];
  if(![threshold,width,rate,ceiling].every(valid)||!width||threshold>ceiling)throw RangeError('return rule');
  const stock=product[id]??0,y=resources[id];
  const q=Math.min(Math.max(0,ceiling-y),stock*(-Math.expm1(-strength*rate*dt/(1+Math.exp((y-threshold)/width)))));
  if(q){product[id]=stock-q;next[id]=y+q;}returned[id]=q;
 }
 return {resources:next,ec:{...ec,waste,product},returned};
}
