import {boundedLateral} from './dawn-lab-bounded-lateral.mjs';
import {distributedAquifer} from './dawn-lab-distributed-aquifer.mjs';
import {distributedLakeStep} from './dawn-lab-distributed-lake.mjs';
// Simultaneous lateral transfer, limited by donor stock and receiver pore space.
export function distributedNetworkStep(nodes,edges,dt,{bounded=false}={}){
 const a=nodes.map(x=>distributedAquifer(x.bands,x.base,x.sy,x.ground));
 const out=nodes.map(()=>0),inc=nodes.map(()=>0),flows=[];
 for(const {i,j,k} of edges){
 if(!a[i]||!a[j]||i===j||!Number.isFinite(k)||k<0)throw RangeError('edge');
 const d=a[i].head-a[j].head,u=d>=0?i:j,v=d>=0?j:i,q=Math.abs(d)*k*dt;
 out[u]+=q;inc[v]+=q;flows.push({u,v,q});
 }
 const delta=nodes.map(()=>0);let lateral=0;
 for(const {u,v,q} of flows){const f=q*Math.min(1,out[u]?a[u].ground/out[u]:1,inc[v]?(a[v].capacity-a[v].ground)/inc[v]:1);delta[u]-=f;delta[v]+=f;lateral+=f;}
 if(bounded){const b=boundedLateral(nodes,edges,dt);for(let i=0;i<nodes.length;i++)delta[i]=b.ground[i]-nodes[i].ground;lateral=b.moved;}
 let evap=0,outlet=0,recharge=0;const pending=nodes.map(()=>0);
 const state=nodes.map((x,i)=>{
 const tau=x.riverResidence;
 if(tau!==undefined&&(!Number.isFinite(tau)||tau<=0))throw RangeError('river residence');
 const arrival=tau===undefined?x.pending:x.pending*(-Math.expm1(-dt/tau));
 pending[i]+=x.pending-arrival;
 const z=distributedLakeStep(x.bands,x.base,x.sy,x.lb,Math.max(0,x.ground+delta[i]),x.lake+arrival,x.recharge*dt,x.k,dt,x.sill,x.pet);
 recharge+=x.recharge*dt;evap+=z.evap;
 if(x.closedBasin===true){if(x.downstream!==null)throw RangeError('closed basin downstream');z.lake+=z.spill;}else if(x.downstream===null)outlet+=z.spill;else pending[x.downstream]+=z.spill;
 return {...x,ground:z.ground,lake:z.lake,head:z.head,wet:z.saturatedArea,pending:0};
 });
 state.forEach((x,i)=>x.pending=pending[i]);
 const sum=xs=>xs.reduce((s,x)=>s+x.ground+x.lake+x.pending,0);
 return {state,evap,outlet,recharge,lateral,residual:sum(nodes)+recharge-evap-outlet-sum(state)};
}
