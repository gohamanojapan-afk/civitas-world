// EC-04b Level 0: passive local transfer; kg tracked element or molecular O2/m².
// Legacy EC remains unchanged. Only labileC is enabled for collection initially.
export const ecSpecies=Object.freeze(Object.fromEntries(Object.entries({
 labileC:['C',true],co2:['C',false],ammonium:['N',false],nitrate:['N',false],phosphate:['P',false],oxygen:['O2',false]
}).map(([id,[ledger,collectible]])=>[id,Object.freeze({ledger,collectible,unit:'kg/m²'})])));
const valid=x=>Number.isFinite(x)&&x>=0;
export function collectEC(resources,ec,{dt,strength=1,rules={}}){
 if(!valid(dt)||!valid(strength)||strength>1||!valid(ec.capacity))throw RangeError('EC parameters');
 const waste={...ec.waste},product={...ec.product},next={...resources},requests={};
 for(const pool of [waste,product])for(const [id,v] of Object.entries(pool))if(!Object.hasOwn(ecSpecies,id)||!valid(v))throw RangeError('EC stock');
 const occupied=[...Object.values(waste),...Object.values(product)].reduce((a,b)=>a+b,0);
 if(occupied>ec.capacity+1e-12)throw RangeError('EC capacity');
 for(const id of Object.keys(rules).sort()){
  if(!Object.hasOwn(ecSpecies,id)||!ecSpecies[id].collectible||!valid(resources[id]))throw RangeError('EC species');
  const {floor=0,threshold,width,rate}=rules[id];
  if(![floor,threshold,width,rate].every(valid)||width===0)throw RangeError('EC rule');
  const activation=1/(1+Math.exp(-(resources[id]-threshold)/width));
  requests[id]=Math.max(0,resources[id]-floor)*(-Math.expm1(-strength*rate*activation*dt));
 }
 const demand=Object.values(requests).reduce((a,b)=>a+b,0);
 const scale=demand?Math.min(1,Math.max(0,ec.capacity-occupied)/demand):0;
 const collected={};
 for(const [id,q] of Object.entries(requests)){const v=q*scale;collected[id]=v;next[id]-=v;if(v)waste[id]=(waste[id]??0)+v;}
 return {resources:next,ec:{...ec,waste,product},collected};
}
