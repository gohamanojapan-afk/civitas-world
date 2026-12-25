import {allocateResources} from '../../engine/src/models/dawn-lab-resource-allocation.mjs';
const guilds=['animals','predators','scavengers'];
// Parent ledgers in absolute kg; provisional excretion rates per model time, not calibrated energetics.
export function prepareChemicalReturn(g,s,ledgers,dt,{ureaFraction=0,phosphateFraction=0}={}){
 if(![dt,ureaFraction,phosphateFraction].every(x=>Number.isFinite(x)&&x>=0)||ureaFraction>1||phosphateFraction>1)throw RangeError('chemical return');
 const quotas=new Map(),groups=ledgers.map(()=>[]);
 for(const k of guilds)for(const [i,a] of s[k].entries()){
  const c=a.reserve[0];
  groups[g.nodes[i].parent].push({id:k+':'+i,demand:{oxygen:Math.min(a.body[0]*.1*dt,c)*32/12}});
 }
 groups.forEach((requests,i)=>{const z=allocateResources({oxygen:ledgers[i].oxygen},requests);for(const a of z.allocations)quotas.set(a.id,a.used.oxygen);});
 return ({parent,child,guild,reserve,need})=>{
  const l=ledgers[parent],id=guild+':'+child,c=reserve[0],quota=quotas.get(id);
  if(quota===undefined)throw Error('missing or repeated metabolic allocation');
  quotas.delete(id);
  const resp=Math.min(c,need,quota*12/32,l.oxygen*12/32);
  reserve[0]-=resp;
  l.oxygen=Math.max(0,l.oxygen-resp*32/12);l.co2+=resp;
  // Independent first-order excretion; defaults disabled until calibrated.
  const u=Math.min(reserve[1]*(-Math.expm1(-ureaFraction*dt)),reserve[0]*28/12);
  const p=reserve[2]*(-Math.expm1(-phosphateFraction*dt));
  reserve[0]-=u*12/28;reserve[1]-=u;reserve[2]-=p;
  l.ureaN+=u;l.phosphate+=p;
  return resp;
 };
}
