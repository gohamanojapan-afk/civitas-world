import {generate,river} from './road-network.mjs';
export function refine(){
const old=generate(),dirs=[[0,0],[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],nodes=[];
const scale=10/Math.sqrt(7),index=new Map();
for(const [parent,p] of old.nodes.entries())for(const [slot,[a,b]] of dirs.entries()){const q=2*p.q-p.r+a,r=p.q+3*p.r+b;const x=scale*(q+r/2),y=scale*Math.sqrt(3)*r/2,angle=-Math.atan2(Math.sqrt(3),5);const id=nodes.length;nodes.push({parent,slot,q,r,x:x*Math.cos(angle)-y*Math.sin(angle),y:x*Math.sin(angle)+y*Math.cos(angle),z:p.z});if(index.has(q+','+r))throw Error('overlap');index.set(q+','+r,id);}
const edges=[];for(const [u,a] of nodes.entries())for(const [dq,dr] of dirs.slice(1,4)){const v=index.get((a.q+dq)+','+(a.r+dr));if(v===undefined)continue;const b=nodes[v],along=a.parent===b.parent?river.includes(a.parent):river.some((p,i)=>p===a.parent&&river[i+1]===b.parent||p===b.parent&&river[i+1]===a.parent);edges.push({u,v,length:scale,cost:scale*(1+(along?0:.4))+.02*Math.abs(a.z-b.z)});}
const coarse=old.roads.map(e=>({u:e.u*7,v:e.v*7,length:10,cost:e.cost}));
function paths(es,s){const adj=nodes.map(()=>[]);for(const e of es){adj[e.u].push([e.v,e]);adj[e.v].push([e.u,e]);}const d=nodes.map(()=>Infinity),prev=[],seen=new Set();d[s]=0;for(let k=0;k<nodes.length;k++){let u=-1;for(let i=0;i<nodes.length;i++)if(!seen.has(i)&&(u<0||d[i]<d[u]))u=i;if(u<0||!Number.isFinite(d[u]))break;seen.add(u);for(const [v,e] of adj[u])if(d[u]+e.cost<d[v]-1e-10){d[v]=d[u]+e.cost;prev[v]=[u,e];}}return {d,prev};}
const terminals=old.nodes.map((_,i)=>i*7),pairs=[];for(const s of terminals)for(const t of terminals)if(s<t)pairs.push([s,t]);
const demand=terminals.filter(s=>!river.includes(s/7)).map(s=>{const d=paths(edges,s).d;return [s,river.map(i=>i*7).sort((a,b)=>d[a]-d[b]||a-b)[0]]});
function union(ps){const used=new Set();for(const [s,t] of ps){const {prev}=paths(edges,s);for(let v=t;v!==s;){if(!prev[v])throw Error('disconnected');const [u,e]=prev[v];used.add(e);v=u;}}return [...used];}
const fine=union(pairs),target=union(demand);
function stats(es){const degree=nodes.map(()=>0);for(const e of es){degree[e.u]++;degree[e.v]++;}const mean=ps=>{const ds=ps.map(([s,t])=>paths(es,s).d[t]);return ds.every(Number.isFinite)?ds.reduce((a,b)=>a+b,0)/ds.length:null;};return {length:es.reduce((a,e)=>a+e.length,0),edges:es.length,branches:degree.flatMap((d,i)=>d>=3?[i]:[]),meanAll:mean(pairs),meanDemand:mean(demand)};}
return {nodes,edges,demand,networks:[coarse,fine,target].map(es=>({edges:es,stats:stats(es)}))};
}
