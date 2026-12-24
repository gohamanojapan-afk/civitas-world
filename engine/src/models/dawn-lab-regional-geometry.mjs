// Explicit geometry adapter: local stocks are per unit area; transport is extensive.
export function regionalGeometry(nodes,links){
 const geometry={},edges=[];
 for(const n of nodes){if(typeof n.id!=='string'||Object.hasOwn(geometry,n.id)||![n.area,n.elevation,n.thickness,n.yield,n.conductivity].every(Number.isFinite)||n.area<=0||n.thickness<=0||n.yield<=0||n.yield>1||n.conductivity<0)throw RangeError('node geometry');
 geometry[n.id]={area:n.area,base:n.elevation-n.thickness,surfaceElevation:n.elevation,yield:n.yield,deepCapacity:n.thickness*n.yield,conductivity:n.conductivity,sedimentOutlet:n.outlet??null};}
 for(const g of Object.values(geometry))if(g.sedimentOutlet!==null&&!Object.hasOwn(geometry,g.sedimentOutlet))throw RangeError('outlet');
 const seen=new Set();for(const {a,b,width,distance} of links){const key=JSON.stringify([a,b].sort());if(!Object.hasOwn(geometry,a)||!Object.hasOwn(geometry,b)||a===b||seen.has(key)||![width,distance].every(Number.isFinite)||width<=0||distance<=0)throw RangeError('edge');seen.add(key);edges.push([a,b,width/distance]);}
 return {geometry,edges};
}
export function regionalGroundStep(depth,geometry,edges,dt){
 if(!Number.isFinite(dt)||dt<0)throw RangeError('dt');
 const volume={},capacity={},head={},out={},ins={},requests=[];
 for(const [id,g] of Object.entries(geometry)){const d=depth[id];if(!Number.isFinite(d)||d<0||d>g.deepCapacity+1e-12)throw RangeError('depth');volume[id]=d*g.area;capacity[id]=g.deepCapacity*g.area;head[id]=g.base+d/g.yield;out[id]=ins[id]=0;}
 for(const [a,b,k] of edges){const d=head[a]-head[b];if(!d)continue;const from=d>0?a:b,to=d>0?b:a,q=Math.abs(d)*k*dt*Math.min(geometry[a].conductivity,geometry[b].conductivity);if(!q)continue;requests.push({from,to,q});out[from]+=q;ins[to]+=q;}
 let exchanged=0;const delta=Object.fromEntries(Object.keys(volume).map(id=>[id,0]));
 for(const {from,to,q} of requests){const v=q*Math.min(1,volume[from]/out[from],Math.max(0,capacity[to]-volume[to])/ins[to]);delta[from]-=v;delta[to]+=v;exchanged+=v;}
 return {depth:Object.fromEntries(Object.keys(volume).map(id=>[id,(volume[id]+delta[id])/geometry[id].area])),exchanged};
}
