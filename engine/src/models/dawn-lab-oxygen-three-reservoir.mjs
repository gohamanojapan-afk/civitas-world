// Conservative uniformization with scaling and squaring of three transient columns.
export function oxygenThreeLinear(s,{dt,a,b,c,d,sinks}){
 const rates=[a,b,c,d,...sinks];if(![s.air,s.pore,s.water,dt,...rates].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('oxygen inputs');
 const sum=sinks.reduce((x,y)=>x+y,0),q=Math.max(a,b+c,d+sum),t=q*dt;
 if(!Number.isFinite(t))throw RangeError('oxygen stiffness');
 const v=[s.air,s.pore,s.water],m=3+sinks.length;
 if(!q||!dt)return {air:v[0],pore:v[1],water:v[2],used:sinks.map(()=>0)};
 const power=Math.max(0,Math.ceil(Math.log2(t/8))),lambda=t/2**power;
 const normalize=x=>{const total=x.reduce((u,w)=>u+w,0);return x.map(w=>w/total);};
 let cols=v.map((_,j)=>{
  let term=Array.from({length:m},(_,i)=>+(i===j)),weight=Math.exp(-lambda),out=term.map(x=>x*weight);
  for(let k=1;k<128;k++){
   const [A,P,W,...U]=term;
   term=[A*(1-a/q)+P*b/q,A*a/q+P*(1-(b+c)/q)+W*d/q,P*c/q+W*(1-(d+sum)/q),...U.map((u,i)=>u+W*sinks[i]/q)];
   weight*=lambda/k;out=out.map((x,i)=>x+weight*term[i]);
   if(k>lambda&&weight<1e-17)break;
  }
  return normalize(out);
 });
 for(let k=0;k<power;k++)cols=cols.map(col=>normalize(col.map((x,i)=>(i>=3?x:0)+cols.reduce((u,c,j)=>u+c[i]*col[j],0))));
 const out=Array.from({length:m},(_,i)=>cols.reduce((u,c,j)=>u+c[i]*v[j],0));
 return {air:out[0],pore:out[1],water:out[2],used:out.slice(3)};
}
