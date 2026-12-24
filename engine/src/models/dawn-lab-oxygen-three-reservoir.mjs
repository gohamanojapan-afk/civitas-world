// Uniformization of a conservative continuous-time Markov generator.
// Stocks kg O2; rates /year. Sink coefficients frozen within each midpoint trial.
export function oxygenThreeLinear(s,{dt,a,b,c,d,sinks}){
 const rates=[a,b,c,d,...sinks];if(![s.air,s.pore,s.water,dt,...rates].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('oxygen inputs');
 const sum=sinks.reduce((x,y)=>x+y,0),q=Math.max(a,b+c,d+sum),n=Math.max(1,Math.ceil(q*dt/8));
 if(!Number.isSafeInteger(n)||n>100000)throw RangeError('oxygen stiffness');
 let v=[s.air,s.pore,s.water,...sinks.map(()=>0)];
 if(!q||!dt)return {air:v[0],pore:v[1],water:v[2],used:v.slice(3)};
 const lambda=q*dt/n;
 for(let i=0;i<n;i++){
  let term=v.slice(),weight=Math.exp(-lambda),out=term.map(x=>x*weight),mass=weight;
  for(let k=1;k<128;k++){
   const [A,P,W,...U]=term;
   term=[A*(1-a/q)+P*b/q,A*a/q+P*(1-(b+c)/q)+W*d/q,P*c/q+W*(1-(d+sum)/q),...U.map((u,j)=>u+W*sinks[j]/q)];
   weight*=lambda/k;mass+=weight;out=out.map((x,j)=>x+weight*term[j]);
   if(k>lambda&&weight<1e-17)break;
  }
  v=out.map(x=>x/mass);
 }
 return {air:v[0],pore:v[1],water:v[2],used:v.slice(3)};
}
