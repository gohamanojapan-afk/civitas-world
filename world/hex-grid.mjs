
// Spherical triangular lattice dual: 10*f*f+2 cells, twelve pentagons.
export function sphericalGrid(f=100){
 const g=(1+Math.sqrt(5))/2,V=[[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]],F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 const norm=v=>{let d=Math.hypot(...v);return v.map(x=>x/d)},ll=v=>[Math.atan2(v[1],v[0])*180/Math.PI,Math.asin(v[2])*180/Math.PI],nodes=[],keys=new Map();
 function node(v){v=norm(v);let k=v.map(x=>Math.round(x*1e9)).join(",");if(!keys.has(k)){keys.set(k,nodes.length);nodes.push({v,adj:new Set(),corners:[]})}return keys.get(k)}
 function tri(a,b,c){let ids=[a,b,c],q=norm([0,1,2].map(i=>ids.reduce((s,j)=>s+nodes[j].v[i],0)));for(let i=0;i<3;i++){let n=nodes[ids[i]];n.adj.add(ids[(i+1)%3]);n.adj.add(ids[(i+2)%3]);n.corners.push(q)}}
 for(const face of F){let [a,b,c]=face.map(i=>V[i]),rows=[];for(let i=0;i<=f;i++){let row=[];for(let j=0;j<=f-i;j++)row.push(node(a.map((x,k)=>x*(f-i-j)+b[k]*i+c[k]*j)));rows.push(row)}for(let i=0;i<f;i++)for(let j=0;j<f-i;j++){tri(rows[i][j],rows[i+1][j],rows[i][j+1]);if(j<f-i-1)tri(rows[i+1][j],rows[i+1][j+1],rows[i][j+1])}}
 return nodes.map((n,i)=>{let [lon,lat]=ll(n.v),l=lon*Math.PI/180,t=lat*Math.PI/180,e=[-Math.sin(l),Math.cos(l),0],north=[-Math.sin(t)*Math.cos(l),-Math.sin(t)*Math.sin(l),Math.cos(t)],dot=(a,b)=>a.reduce((s,x,j)=>s+x*b[j],0),ring=n.corners.sort((a,b)=>Math.atan2(dot(a,north),dot(a,e))-Math.atan2(dot(b,north),dot(b,e))).map(ll);ring.reverse();ring.push(ring[0]);return {id:"hex:"+i,lon,lat,ring,neighbors:[...n.adj].map(j=>"hex:"+j)}})
}
