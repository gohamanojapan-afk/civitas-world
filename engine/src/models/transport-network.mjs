// Costs and available capacity supplied by owning models. Parallel edges allowed.
export function leastCostRoute(nodes,edges,origin,destination){
 const ids=new Set(nodes);if(ids.size!==nodes.length||!ids.has(origin)||!ids.has(destination))throw new RangeError('invalid nodes')
 const adj=new Map(nodes.map(n=>[n,[]])),seen=new Set()
 for(const e of edges){
 if(!ids.has(e.from)||!ids.has(e.to)||typeof e.id!=='string'||!e.id||seen.has(e.id)||typeof e.mode!=='string'||!e.mode||typeof e.allowed!=='boolean'||!Number.isFinite(e.cost)||e.cost<0||!Number.isFinite(e.capacity)||e.capacity<0)throw new RangeError('invalid edge')
 seen.add(e.id);if(e.allowed&&e.capacity>0)adj.get(e.from).push(e)
 }
 const dist=new Map([[origin,0]]),prev=new Map(),done=new Set()
 while(true){
 let u=null,best=Infinity;for(const [n,d] of dist)if(!done.has(n)&&d<best){u=n;best=d}
 if(u===null)return null;if(u===destination)break;done.add(u)
 for(const e of adj.get(u)){const d=best+e.cost;if(!Number.isFinite(d))throw new RangeError('route cost overflow');if(d<(dist.get(e.to)??Infinity)){dist.set(e.to,d);prev.set(e.to,e)}}
 }
 const path=[];for(let n=destination;n!==origin;){const e=prev.get(n);path.unshift(e);n=e.from}
 return {cost:dist.get(destination),edges:path.map(e=>e.id),capacity:path.length?Math.min(...path.map(e=>e.capacity)):null}
}
// Candidate logit shares over externally enumerated feasible alternatives.
export function routeChoiceShares(costs,sensitivity){
 if(!Number.isFinite(sensitivity)||sensitivity<0||costs.some(c=>c!==null&&(!Number.isFinite(c)||c<0)))throw new RangeError('invalid route choice')
 const valid=costs.filter(c=>c!==null);if(!valid.length)return costs.map(()=>0)
 const min=Math.min(...valid),w=costs.map(c=>c===null?0:sensitivity===0?1:Math.exp(-sensitivity*(c-min))),sum=w.reduce((a,b)=>a+b,0)
 return w.map(v=>v/sum)
}
