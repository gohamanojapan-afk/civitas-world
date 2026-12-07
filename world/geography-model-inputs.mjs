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
 // Exact mesh route: boundary aggregation alone cannot prove a continuous path.
 // Use one consistent metric snapshot per directed connection per search.
 function permanentRoute(start,end,evaluate){
   if(typeof evaluate!=="function")throw Error("Explicit transport metric policy required");
   const metrics=new Map();
   const key=(mode,id,from,to)=>JSON.stringify([mode,id??null,from,to]);
   const path=runtime.route(start,end,(edge,from,to,context)=>{
     const k=key(edge.mode,edge.mode==="infrastructure"?edge.id:null,from,to);
     if(!metrics.has(k)){
       const m=evaluate(edge,from,to,context);
       if(m===null)metrics.set(k,null);
       else{
         for(const field of ["capacity","cost","time"])if(!Number.isFinite(m[field])||m[field]<0)throw Error("Invalid permanent transport metric "+field);
         metrics.set(k,{capacity:m.capacity,cost:m.cost,time:m.time});
       }
     }
     const m=metrics.get(k);
     return m&&m.capacity>0?m.cost:null;
   });
   if(path===null)return null;
   let capacity=null,time=0;
   const steps=path.steps.map(e=>{
     const m=metrics.get(key(e.mode,e.infrastructureId,e.from,e.to));
     if(!m||m.capacity<=0)throw Error("Inconsistent route snapshot");
     capacity=capacity===null?m.capacity:Math.min(capacity,m.capacity);
     time+=m.time;
     if(!Number.isFinite(time))throw Error("Route time overflow");
     return {...e,capacity:m.capacity,time:m.time,fromRegion:runtime.partition.regionOf(e.from),toRegion:runtime.partition.regionOf(e.to)};
   });
   return {...path,steps,capacity,time,status:"permanent-mesh-route-model-policy"};
 }
 // Explicit local inflows and demands for every basin in one common volume unit
 // and interval. No rainfall-to-runoff coefficient, reservoir or historical
 // discharge is inferred from the modern topology.
 function basinWaterBalance(read,solveReach){
   const order=runtime.reference.basinOrder();
   if(order===null)throw Error("Basin reference unavailable");
   if(typeof read!=="function"||typeof solveReach!=="function")throw Error("Explicit water inputs and reach model required");
   const incoming=new Map(),rows=[];
   let localTotal=0,consumedTotal=0,terminalTotal=0;
   for(const id of order){
     const data=read(id);
     if(!data||!["localInflow","demand"].every(k=>Number.isFinite(data[k])&&data[k]>=0))throw Error("Missing or invalid basin water input "+id);
     const upstreamInflow=incoming.get(id)??0,inflow=upstreamInflow+data.localInflow;
     if(!Number.isFinite(inflow))throw Error("Water inflow overflow");
     const result=solveReach(inflow,[data.demand]),reach=result?.reaches?.[0];
     if(result?.reaches?.length!==1||!reach||![reach.inflow,reach.consumed,reach.outflow,reach.unmet,result.outflow].every(x=>Number.isFinite(x)&&x>=0)||reach.inflow!==inflow||reach.consumed>data.demand||reach.consumed>inflow||result.outflow!==reach.outflow||Math.abs(inflow-reach.consumed-reach.outflow)>1e-10*Math.max(1,inflow)||Math.abs(data.demand-reach.consumed-reach.unmet)>1e-10*Math.max(1,data.demand))throw Error("Invalid reach balance");
     const nextDown=runtime.reference.basin(id).nextDown;
     if(nextDown)incoming.set(nextDown,(incoming.get(nextDown)??0)+reach.outflow);
     else terminalTotal+=reach.outflow;
     localTotal+=data.localInflow;consumedTotal+=reach.consumed;
     rows.push({id,nextDown,localInflow:data.localInflow,upstreamInflow,demand:data.demand,...reach});
   }
   if(![localTotal,consumedTotal,terminalTotal].every(Number.isFinite)||Math.abs(localTotal-consumedTotal-terminalTotal)>1e-9*Math.max(1,localTotal))throw Error("Basin network conservation failure");
   return {rows,localTotal,consumedTotal,terminalTotal,status:"explicit-input-basin-water-balance-no-storage"};
 }
 // Historical cultivated land and fertility must be supplied by the owning
 // simulation. Modern soil/climate references are available to an explicit
 // policy, never automatically substituted for these historical values.
 function agriculturalInput(id,state,policy){
   const total=fullArea(id);
   if(state?.id!==id||state.total!==total||!Number.isFinite(state.land)||state.land<0||state.land>total||!Number.isFinite(state.cultivatedKm2)||state.cultivatedKm2<0||state.cultivatedKm2>state.land||!Number.isFinite(state.fertility)||state.fertility<0||state.fertility>1)throw Error("Explicit historical agricultural state required");
   if(typeof policy!=="function")throw Error("Explicit agricultural policy required");
   const historical=structuredClone(state),geography=runtime.tile(id);
   const selected=policy(historical,geography);
   if(!selected||!Number.isFinite(selected.potentialYieldPerKm2)||selected.potentialYieldPerKm2<0||!Number.isFinite(selected.temperatureSuitability)||selected.temperatureSuitability<0||selected.temperatureSuitability>1)throw Error("Invalid agricultural model inputs");
   return {...structuredClone(selected),area:state.cultivatedKm2,potentialYield:selected.potentialYieldPerKm2,fertility:state.fertility,temperatureSuitability:selected.temperatureSuitability};
 }
 // Prepare requests for the existing annual controller, which alone owns
 // opening fertility, population, annual duration and atomic state updates.
 function annualAgricultureRequests(openingWorld,activeIds,read){
   if(typeof read!=="function"||new Set(activeIds).size!==activeIds.length)throw Error("Explicit annual tile inputs required");
   const tiles=new Map(openingWorld.tiles.map(t=>[t.id,t]));
   return activeIds.map(id=>{
     const t=tiles.get(id);
     if(!t||t.areaKm2!==fullArea(id))throw Error("Annual tile geometry mismatch");
     const request=read(id,structuredClone(t),runtime.tile(id));
     if(!request||!request.input||!request.soil||!request.realized)throw Error("Missing annual tile request");
     const {input,soil,realized,overrides={}}=request;
     if(["fertility","population","area","potentialYield","temperatureSuitability","days"].some(k=>Object.hasOwn(input,k)))throw Error("Duplicate owned agricultural input");
     const geo=agriculturalInput(id,{id,total:t.areaKm2,land:t.historicalLandKm2,cultivatedKm2:request.cultivatedKm2,fertility:t.environment?.fertility},()=>({potentialYieldPerKm2:request.potentialYieldPerKm2,temperatureSuitability:request.temperatureSuitability}));
     if(geo.area+(t.environment?.forest?.area??0)>t.historicalLandKm2)throw Error("Historical land use overallocated");
     return {id,input:{...structuredClone(input),area:geo.area,potentialYield:geo.potentialYield,temperatureSuitability:geo.temperatureSuitability,days:360},soil:structuredClone(soil),realized:structuredClone(realized),overrides:structuredClone(overrides)};
   });
 }
 return Object.freeze({modernSurfaceLayer,historicalAreaInput,regionalRouteInput,permanentRoute,basinWaterBalance,agriculturalInput,annualAgricultureRequests});
}
