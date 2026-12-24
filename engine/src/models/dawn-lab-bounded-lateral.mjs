import {prepareAquifer} from './dawn-lab-distributed-aquifer.mjs';
// Pairwise bounded relaxation; symmetric sweep reduces ordering bias.
export function boundedLateral(nodes,edges,dt,{trace=false}={}){
 if(!Number.isFinite(dt)||dt<=0)throw RangeError('dt');
 const g=nodes.map(x=>x.ground),queries=nodes.map(x=>prepareAquifer(x.bands,x.base,x.sy)),a=(i,v)=>queries[i](v);
 let moved=0,maxReversal=0;const transfers=[];
 for(const e of [...edges,...[...edges].reverse()]){
 const {i,j,k:nominal}=e;if(!nodes[i]||!nodes[j]||i===j||!Number.isFinite(nominal)||nominal<0)throw RangeError('edge');
 let u=i,v=j;if(a(u,g[u]).head<a(v,g[v]).head)[u,v]=[v,u];
 const d=a(u,g[u]).head-a(v,g[v]).head;
 // Optional donor saturated thickness proxy; legacy edges unchanged.
 if(e.interfaceSill!==undefined&&!Number.isFinite(e.interfaceSill))throw RangeError('interface sill');
 const interfaceBase=e.interfaceSill!==undefined?Math.max(e.interfaceSill,nodes[u].base,nodes[v].base):e.sharedInterface===true?Math.max(nodes[u].base,nodes[v].base):nodes[u].base;
 const thickness=Math.max(0,a(u,g[u]).head-interfaceBase);
 const k=e.saturatedThickness===true||e.sharedInterface===true||e.interfaceSill!==undefined?nominal*thickness/30:nominal;
 if(d===0||k===0)continue;
 let lo=0,hi=Math.min(g[u],a(v,g[v]).capacity-g[v]);
 const diff=q=>a(u,g[u]-q).head-Math.max(a(v,g[v]+q).head,e.interfaceSill??-Infinity);
 if(diff(hi)<0)for(let z=0;z<48;z++){const m=(lo+hi)/2;if(diff(m)>=0)lo=m;else hi=m;}else lo=hi;
 const q=lo>0?lo*(-Math.expm1(-k*d*dt/(2*lo))):0;
 if(trace&&q>0)transfers.push({u,v,q,donorWater:g[u]});
 g[u]-=q;g[v]+=q;moved+=q;maxReversal=Math.max(maxReversal,-(a(u,g[u]).head-a(v,g[v]).head));
 }
 return {ground:g,moved,maxReversal,...(trace?{transfers}:{})};
}

