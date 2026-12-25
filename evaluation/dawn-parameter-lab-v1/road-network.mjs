export const elevation=[600,300,100,700,500,250,90,800,600,350,150,80,650,450,180,70,500,200,60], river=[2,6,10,14,17];
export function generate(){
const nodes=[];for(let r=-2;r<=2;r++)for(let q=-2;q<=2;q++)if(Math.abs(q+r)<=2)nodes.push({q,r,x:10*(q+r/2),y:5*Math.sqrt(3)*r,z:elevation[nodes.length]});
const edges=[];for(let u=0;u<19;u++)for(let v=u+1;v<19;v++){const a=nodes[u],b=nodes[v],d=Math.max(Math.abs(a.q-b.q),Math.abs(a.r-b.r),Math.abs(a.q+a.r-b.q-b.r));if(d!==1)continue;const along=river.some((x,i)=>x===u&&river[i+1]===v||x===v&&river[i+1]===u);const slope=Math.abs(a.z-b.z)/10000;edges.push({u,v,along,slope,cost:10*(1+20*slope+(along?0:.4))});}
const parent=nodes.map((_,i)=>i),root=i=>parent[i]===i?i:root(parent[i]);const roads=[];for(const e of [...edges].sort((a,b)=>a.cost-b.cost||a.u-b.u||a.v-b.v)){const a=root(e.u),b=root(e.v);if(a!==b){parent[a]=b;roads.push(e);}}
function distances(es){const d=nodes.map((_,i)=>nodes.map((_,j)=>i===j?0:Infinity));for(const e of es)d[e.u][e.v]=d[e.v][e.u]=e.cost;for(let k=0;k<19;k++)for(let i=0;i<19;i++)for(let j=0;j<19;j++)d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);return d;}
for(const e of [...edges].sort((a,b)=>a.cost-b.cost||a.u-b.u||a.v-b.v))if(!roads.includes(e)&&distances(roads)[e.u][e.v]>2.5*e.cost)roads.push(e);
const stats=es=>{const degree=nodes.map((_,i)=>es.filter(e=>e.u===i||e.v===i).length),d=distances(es);return {edges:es.length,lengthKm:10*es.length,degree,meanCost:d.flat().reduce((a,b)=>a+b,0)/(19*18),riverEdges:es.filter(e=>e.along).length};};
return {nodes,edges,roads,uniform:stats(edges),adaptive:stats(roads)};
}
