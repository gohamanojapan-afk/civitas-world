import assert from 'node:assert/strict';
export function flow(n,edges,b,D){
 const p=new Float64Array(n),r=Float64Array.from(b),z=new Float64Array(n),v=new Float64Array(n),a=new Float64Array(n),diag=new Float64Array(n);
 assert(Math.abs(b.reduce((s,x)=>s+x,0))<1e-9);
 const g=edges.map(({i,j,distanceKm},k)=>{const x=D[k]/distanceKm;assert(x>0&&Number.isFinite(x));diag[i]+=x;diag[j]+=x;return x});
 r[0]=0;
 const dot=(x,y)=>x.reduce((s,t,i)=>s+t*y[i],0);
 for(let i=1;i<n;i++)v[i]=z[i]=r[i]/diag[i];
 let rz=dot(r,z),iter=0;
 while(Math.max(...r.map(Math.abs))>1e-10&&iter++<n*20){
 a.fill(0);edges.forEach(({i,j},k)=>{const q=g[k]*(v[i]-v[j]);a[i]+=q;a[j]-=q});a[0]=0;
 const alpha=rz/dot(v,a);
 for(let i=1;i<n;i++){p[i]+=alpha*v[i];r[i]-=alpha*a[i];z[i]=r[i]/diag[i]}
 const next=dot(r,z);for(let i=1;i<n;i++)v[i]=z[i]+next/rz*v[i];rz=next;
 }
 const q=edges.map(({i,j},k)=>g[k]*(p[i]-p[j])),div=new Float64Array(n);
 edges.forEach(({i,j},k)=>{div[i]+=q[k];div[j]-=q[k]});
 const residual=Math.max(...div.map((x,i)=>Math.abs(x-b[i])));
 assert(residual<1e-7,'flow conservation '+residual);
 return {p,q,residual,iter};
}
export function step(n,edges,b,D,{dt=.1,gamma=1.8,floor=1e-4}={}){
 assert(dt>0&&dt<=1&&floor>0&&floor<=1&&gamma>0);
 const f=flow(n,edges,b,D);
 return {...f,D:D.map((d,k)=>{const x=Math.abs(f.q[k])**gamma;return Math.max(floor,(1-dt)*d+dt*x/(1+x))})};
}
export function test(){
 const e=[{i:0,j:1,distanceKm:1},{i:1,j:2,distanceKm:1},{i:0,j:2,distanceKm:4}],b=[1,0,-1];
 let D=[1,1,1],max=0;
 const initial=flow(3,e,b,D);assert(Math.abs(initial.q[0]-2/3)<1e-9);
 for(let t=0;t<500;t++){const s=step(3,e,b,D);D=s.D;max=Math.max(max,s.residual)}
 assert(D[0]>D[2]&&D[1]>D[2]);assert(D.every(x=>x>=1e-4&&x<=1));
 return {D,max};
}
