import {allocateResources} from './dawn-lab-resource-allocation.mjs';
import {maintenancePathways} from './dawn-lab-microbial-maintenance-pathways.mjs';
// Products become available at the next step, never within the same allocation.
export function maintenanceCommunityStep(s,requests){
 const rows=requests.map(r=>{
  const p=maintenancePathways[r.guild],y=r.yieldPerReaction??1;
  if(!p||!Number.isFinite(y)||y<=0||!Number.isFinite(r.demand)||r.demand<0||![...Object.keys(p.inputs),...Object.keys(p.outputs)].every(k=>Object.hasOwn(s,k)))throw RangeError('maintenance request');
  return {...r,y,p,extent:r.demand/y};
 }).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 const allocation=allocateResources(s,rows.map(r=>({id:r.id,demand:Object.fromEntries(Object.entries(r.p.inputs).map(([k,v])=>[k,v*r.extent]))})));
 const state={...allocation.remaining},results=[];
 for(let i=0;i<rows.length;i++){
  const r=rows[i],f=allocation.allocations[i].fraction,extent=r.extent*f;
  for(const [k,v] of Object.entries(r.p.outputs))state[k]+=v*extent;
  results.push({id:r.id,extent,supplied:r.demand*f,unmet:r.demand*(1-f)});
 }
 return {state,results,allocation};
}
