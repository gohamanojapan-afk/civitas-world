// World-side SM-02 boundary. Reference values are never written to history.
// Explicit historical state and model-owned access/metrics are required.
export function createGeographyModelInputs(world,runtime){
 const area=new Map(world.tiles.map(t=>[t.id,t.areaKm2]));
 if(area.size!==world.tiles.length)throw Error("Duplicate permanent tile");
 const fullArea=id=>{
   const a=area.get(id);
   if(!Number.isFinite(a)||a<=0)throw Error("Unknown tile or invalid area");
   return a;
 };
 function modernSurfaceLayer(id){
   const total=fullArea(id),f=runtime.tile(id).surfaceFractions;
   if(f===null)return null;
   const parts=[["land","landFraction"],["lake","lakeFraction"],["ocean","oceanFraction"],["unresolved","unresolvedFraction"]].map(([key,field])=>{
     const fraction=f[field];
     if(!Number.isFinite(fraction)||fraction<0||fraction>1)throw Error("Invalid surface fraction");
     return {id:key,area:total*fraction};
   });
   if(Math.abs(parts.reduce((s,p)=>s+p.area,0)-total)>1e-10*total)throw Error("Surface area mismatch");
   return {id,total,layers:{surface:parts},status:"modern-reference-estimate",coarseFineMaxDelta:f.coarseFineMaxDelta};
 }
 function historicalAreaInput(id,state,change){
   const total=fullArea(id);
   if(state?.id!==id||state.total!==total||!Number.isFinite(state.land)||state.land<0||state.land>total)throw Error("Explicit historical land state required");
   if(!Number.isFinite(change?.gained)||change.gained<0||!Number.isFinite(change?.lost)||change.lost<0)throw Error("Explicit area changes required");
   return {id,total,land:state.land,gained:change.gained,lost:change.lost};
 }
 // SM-02 leastCostRoute expects individual directed edges, not boundary sums.
 // A caller must supply physical access, cost and available capacity.
 function regionalRouteInput(evaluate){
   const links=runtime.regionalTransport(evaluate);
   const nodes=runtime.partition.snapshot().map(r=>r.id),edges=[];
   for(const g of links)for(const c of g.connections){
     edges.push({id:JSON.stringify([c.mode,c.infrastructureId,c.from,c.to]),from:g.from,to:g.to,mode:c.mode,allowed:c.capacity>0,cost:c.cost,capacity:c.capacity,time:c.time,permanentFrom:c.from,permanentTo:c.to,infrastructureId:c.infrastructureId});
   }
   if(new Set(edges.map(e=>e.id)).size!==edges.length)throw Error("Duplicate model transport edge");
   return {nodes,edges,status:"boundary-link-network-not-end-to-end-throughput"};
 }
 return Object.freeze({modernSurfaceLayer,historicalAreaInput,regionalRouteInput});
}
