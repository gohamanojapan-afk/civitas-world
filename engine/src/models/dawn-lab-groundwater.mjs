// Unconfined lumped aquifers: volume m3, area km2, elevation m,
// conductance m2/year (effective cross-section and path length).
export function groundwaterStep(nodes,edges,dt){
 if(!Number.isFinite(dt)||dt<=0)throw RangeError('dt');
 const ids=new Map(nodes.map((x,i)=>[x.id,i]));
 if(ids.size!==nodes.length)throw RangeError('duplicate');
 const head=nodes.map(x=>{if(![x.area,x.yield,x.base,x.surface,x.volume,x.recharge].every(Number.isFinite)||x.area<=0||x.yield<=0||x.yield>1||x.surface<x.base||x.volume<0||x.recharge<0)throw RangeError('node');return x.base+(x.volume+x.recharge)/(x.area*1e6*x.yield);});
 const available=nodes.map(x=>x.volume+x.recharge),demand=nodes.map(()=>0),flows=[];
 for(const e of edges){let i=ids.get(e.a),j=ids.get(e.b);if(i===undefined||j===undefined||i===j||!Number.isFinite(e.k)||e.k<0)throw RangeError('edge');if(head[i]<head[j])[i,j]=[j,i];const q=e.k*(head[i]-head[j])*dt;demand[i]+=q;flows.push({i,j,q});}
 const remaining=[...available],incoming=nodes.map(()=>0);
 for(const f of flows){const q=Math.min(remaining[f.i],f.q*Math.min(1,demand[f.i]?available[f.i]/demand[f.i]:1));remaining[f.i]-=q;incoming[f.j]+=q;f.q=q;}
 const springs=[];const state=nodes.map((x,i)=>{const v=remaining[i]+incoming[i],cap=(x.surface-x.base)*x.area*1e6*x.yield;const spring=Math.max(0,v-cap);springs.push(spring);return {...x,volume:v-spring,recharge:0};});
 return {state,springs,flows,residual:available.reduce((a,b)=>a+b,0)-state.reduce((a,b)=>a+b.volume,0)-springs.reduce((a,b)=>a+b,0)};
}
