import {allocateResources} from '../../engine/src/models/dawn-lab-resource-allocation.mjs';
const guilds=['animals','predators','scavengers'];
// Parent ledgers in absolute kg; provisional excretion fractions, not calibrated energetics.
export function prepareChemicalReturn(g,s,ledgers,dt,{ureaFraction=.5,phosphateFraction=.5}={}){
 if(![dt,ureaFraction,phosphateFraction].every(x=>Number.isFinite(x)&&x>=0)||ureaFraction>1||phosphateFraction>1)throw RangeError('chemical return');
 const quotas=new Map(),groups=ledgers.map(()=>[]);
 for(const k of guilds)for(const [i,a] of s[k].entries()){
  const c=a.reserve[0],u=c?Math.min(ureaFraction*a.reserve[1]/c,28/12):0;
  groups[g.nodes[i].parent].push({id:k+':'+i,demand:{oxygen:Math.min(a.body[0]*.1*dt,c*(1-u*12/28))*32/12}});
 }
 groups.forEach((requests,i)=>{const z=allocateResources({oxygen:ledgers[i].oxygen},requests);for(const a of z.allocations)quotas.set(a.id,a.used.oxygen);});
 return ({parent,child,guild,reserve,need})=>{
  const l=ledgers[parent],id=guild+':'+child,c=reserve[0],quota=quotas.get(id);
  if(quota===undefined)throw Error('missing or repeated metabolic allocation');
  quotas.delete(id);
  if(!c)return 0;
  const nRatio=reserve[1]/c,pRatio=reserve[2]/c,uRatio=Math.min(ureaFraction*nRatio,28/12),r=1-uRatio*12/28;
  const debit=r>0?Math.min(c,need/r,quota*12/32/r,l.oxygen*12/32/r):0;
  const resp=debit*r,n=debit*nRatio,p=debit*pRatio,u=debit*uRatio;
  reserve[0]-=debit;reserve[1]=Math.max(0,reserve[1]-n);reserve[2]=Math.max(0,reserve[2]-p);
  l.oxygen=Math.max(0,l.oxygen-resp*32/12);l.co2+=resp;l.ureaN+=u;l.phosphate+=p*phosphateFraction;l.unclassifiedN+=n-u;l.unclassifiedP+=p*(1-phosphateFraction);
  return Math.min(need,resp);
 };
}
