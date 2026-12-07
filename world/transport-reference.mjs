// GEO-07: permanent-mesh route reference, with explicit caller-supplied access.
// Geometric candidates are not infrastructure or proof of navigability.
export function createTransportReference(earth,physical,water,infrastructure=[]){
 const land=new Map(earth.tiles.map(t=>[t.id,t])),nodes=new Map(),adj=new Map(),edges=new Map();
 if(land.size!==earth.tiles.length||physical.earthSha256!==water.earthSha256||!physical.earthSha256)throw Error("Transport reference identity mismatch");
 const surface=new Map(water.permanentLandSurfaceReference.map(t=>[t.id,t]));
 if(surface.size!==land.size||[...land.keys()].some(k=>!surface.has(k)))throw Error("Land surface identity mismatch");
 for(const [id,t] of land)nodes.set(id,{id,lat:t.lat,lon:t.lon,permanentLand:true,surfaceReference:surface.get(id).surfaceReference});
 for(const t of water.nodes){
   if(nodes.has(t.id))throw Error("Duplicate mesh node");
   nodes.set(t.id,{id:t.id,lat:t.lat,lon:t.lon,permanentLand:false,surfaceReference:t.surfaceReference});
 }
 for(const k of nodes.keys())adj.set(k,[]);
 const key=(a,b)=>JSON.stringify([a,b].sort());
 function add(a,b,mode,row){
   if(a===b||!nodes.has(a)||!nodes.has(b)||!Number.isFinite(row.distanceKm)||row.distanceKm<=0||edges.has(key(a,b)))throw Error("Invalid mesh edge");
   const e=Object.freeze({...structuredClone(row),a,b,mode});
   edges.set(key(a,b),e);
   adj.get(a).push([b,e]);adj.get(b).push([a,e]);
 }
 for(const e of physical.edges){
   if(!land.has(e.a)||!land.has(e.b)||!land.get(e.a).neighbors.includes(e.b)||!land.get(e.b).neighbors.includes(e.a))throw Error("Invalid permanent land edge");
   add(e.a,e.b,"land",e);
 }
 for(const e of water.edges){
   if(land.has(e.a)||land.has(e.b))throw Error("Invalid water edge");
   add(e.a,e.b,"water",e);
 }
 for(const e of water.shore){
   if(!land.has(e.land)||land.has(e.water)||!land.get(e.land).neighbors.includes(e.water))throw Error("Invalid transition");
   add(e.land,e.water,"transition",e);
 }
 // Explicit infrastructure can span nonadjacent nodes and coexist with mesh edges.
 const infrastructureById=new Map();
 for(const row of infrastructure){
   const {id,a,b,kind,distanceKm}=row;
   if(typeof id!=="string"||!id||infrastructureById.has(id)||!nodes.has(a)||!nodes.has(b)||a===b||typeof kind!=="string"||!kind||!Number.isFinite(distanceKm)||distanceKm<=0)throw Error("Invalid infrastructure link");
   const e=Object.freeze({...structuredClone(row),mode:"infrastructure"});
   infrastructureById.set(id,e);
   adj.get(a).push([b,e]);if(row.directed!==true)adj.get(b).push([a,e]);
 }
 function route(start,end,access){
   if(!nodes.has(start)||!nodes.has(end))throw Error("Unknown mesh node");
   if(typeof access!=="function")throw Error("Explicit access policy required");
   const distance=new Map([[start,0]]),previous=new Map(),heap=[[0,start]];
   function push(item){let i=heap.length;heap.push(item);while(i){let p=(i-1)>>1;if(heap[p][0]<=item[0])break;heap[i]=heap[p];i=p;}heap[i]=item;}
   function pop(){const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(2*i+1<heap.length){let j=2*i+1;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(heap[j][0]>=last[0])break;heap[i]=heap[j];i=j;}heap[i]=last;}return first;}
   while(heap.length){
     const [d,u]=pop();if(distance.get(u)!==d)continue;
     if(u===end){
       const steps=[];for(let v=end;v!==start;){const [a,e,cost]=previous.get(v);steps.push({from:a,to:v,mode:e.mode,...(e.mode==="infrastructure"?{infrastructureId:e.id}:{}),distanceKm:e.distanceKm,cost});v=a;}
       steps.reverse();return {cost:d,distanceKm:steps.reduce((s,e)=>s+e.distanceKm,0),steps};
     }
     for(const [v,e] of adj.get(u)){
       const cost=access(structuredClone(e),u,v);
       if(cost===null)continue;
       if(!Number.isFinite(cost)||cost<0)throw Error("Invalid access cost");
       const next=d+cost;if(!Number.isFinite(next))throw Error("Route cost overflow");
       if(next<(distance.get(v)??Infinity)){distance.set(v,next);previous.set(v,[u,e,cost]);push([next,v]);}
     }
   }
   return null;
 }
 return Object.freeze({
   node:id=>nodes.has(id)?structuredClone(nodes.get(id)):null,
   edge:(a,b)=>edges.has(key(a,b))?structuredClone(edges.get(key(a,b))):null,
   neighbors:id=>{if(!adj.has(id))throw Error("Unknown mesh node");return adj.get(id).map(([to,e])=>({to,...structuredClone(e)}));},
   infrastructure:id=>infrastructureById.has(id)?structuredClone(infrastructureById.get(id)):null,
   route,
   counts:()=>({nodes:nodes.size,edges:edges.size})
 });
}
