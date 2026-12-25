import {refine} from './road-refine.mjs';
import {river} from './road-network.mjs';
export function trunkStudy(){
const a=refine(),{nodes,edges,demand}=a,centers=river.map(i=>i*7);
function path(es,s,targets,discount=new Set(),factor=1){
const adj=nodes.map(()=>[]);for(const e of es){adj[e.u].push([e.v,e]);adj[e.v].push([e.u,e]);}
const d=nodes.map(()=>Infinity),prev=[],seen=new Set();d[s]=0;
for(let k=0;k<nodes.length;k++){let u=-1;for(let i=0;i<nodes.length;i++)if(!seen.has(i)&&(u<0||d[i]<d[u]))u=i;if(u<0||!Number.isFinite(d[u]))break;seen.add(u);
if(targets.includes(u)){const route=[];for(let v=u;v!==s;){const [p,e]=prev[v];route.push(e);v=p;}return {route,cost:d[u],end:u};}
for(const [v,e] of adj[u]){const c=d[u]+e.cost*(discount.has(e)?factor:1);if(c<d[v]-1e-10){d[v]=c;prev[v]=[u,e];}}}return null;}
const trunk=new Set();for(let i=1;i<centers.length;i++)for(const e of path(edges,centers[i-1],[centers[i]]).route)trunk.add(e);
const junctions=[...new Set([...trunk].flatMap(e=>[e.u,e.v]))];
const C=a.networks[2].edges,D=[...new Set([...C,...trunk])];
function rebuild(factor){const used=new Set(trunk),connections=[];for(const [s] of demand){const p=path(edges,s,junctions,used,factor);connections.push([s,p.end]);for(const e of p.route)used.add(e);}return {es:[...used],connections};}
const E=rebuild(1),F=rebuild(.65);
function stats(es){const degree=nodes.map(()=>0),counts=new Map();for(const e of es){degree[e.u]++;degree[e.v]++;}
const trips=demand.map(([s,t])=>path(es,s,[t]));const access=demand.map(([s])=>path(es,s,centers));for(const p of trips)if(p)for(const e of p.route)counts.set(e,(counts.get(e)||0)+1);
const mean=ps=>ps.every(Boolean)?ps.reduce((v,p)=>v+p.cost,0)/ps.length:null;
const length=es.reduce((v,e)=>v+e.length,0);return {length,meanDemand:mean(trips),meanAccess:mean(access),branches:degree.flatMap((d,i)=>d>=3?[i]:[]),shared:es.filter(e=>(counts.get(e)||0)>=2).reduce((v,e)=>v+e.length,0)/length,removed:C.filter(e=>!es.includes(e)).length};}
return {nodes,centers,trunk:[...trunk],demand,networks:[{name:'C 河川需要',es:C},{name:'D 幹線追加',es:D},{name:'E 支線再探索',...E},{name:'F 共通経路優遇',...F}].map(n=>({...n,stats:stats(n.es)}))};}
