// kg elemental C, N, P and mineral sediment per m2; water m; dt years.
export function biocrustStep(s,{dt,rain,light,temperature,investment=.2,protection=true,symmetric=false}){
 const x={...s}; if(symmetric)x.water+=rain/2; const wet=x.water/(x.water+.005);
 const thermal=Math.max(0,Math.min(2,temperature/20));
 const decay=x.eps*(-Math.expm1(-.5*dt));x.eps-=decay;x.co2+=decay;
 const gross=Math.min(x.co2,x.n/.1/(1-investment),x.p/.01/(1-investment),(symmetric?x.biomass*Math.expm1(4*wet*light*thermal*(1-investment)*dt)/(1-investment):x.biomass*4*wet*light*thermal*dt),light*2*dt);
 const cost=gross*investment, growth=gross-cost;
 x.co2-=gross;x.eps+=cost;x.biomass+=growth;x.n-=growth*.1;x.p-=growth*.01;
 const death=x.biomass*(-Math.expm1(-(.1+.5*(1-wet))*dt));x.biomass-=death;x.co2+=death;x.n+=death*.1;x.p+=death*.01;
 const cover=protection?x.eps/(x.eps+.002):0;
 x.water+=symmetric?rain/2:rain;const runoff=Math.max(0,x.water-.03);x.water-=runoff;x.runoff+=runoff;
 const evap=Math.min(x.water,.8*light*thermal*dt*x.water/(x.water+.005)*(1-.5*cover));x.water-=evap;x.vapor+=evap;
 const erosion=Math.min(x.sediment,runoff*2*(1-.8*cover));x.sediment-=erosion;x.exported+=erosion;
 return {state:x,gross,cost,death,cover,evap,runoff,erosion};
}

// Matched forcing, bounded substeps; symmetric rain splitting and exponential unconstrained growth.
export function biocrustRefined(s,opts,{maxDt=1/3072,symmetric=true}={}){
 const count=Math.max(1,Math.ceil(opts.dt/maxDt));let state=s,gross=0,cost=0;
 for(let i=0;i<count;i++){
  const dt=opts.dt/count,rain=opts.rain/count;
  const z=biocrustStep(state,{...opts,dt,rain,symmetric});state=z.state;gross+=z.gross;cost+=z.cost;
 }
 return {state,gross,cost};
}

export function biocrustAdaptive(s,opts,{tol=1e-3,maxDepth=10}={}){
 let calls=0,limited=0;
 const step=(s,o)=>{calls++;return biocrustStep(s,{...o,symmetric:true});};
 function solve(s,o,depth){
  const a=step(s,o),half={...o,dt:o.dt/2,rain:o.rain/2},b=step(s,half),c=step(b.state,half);
  const err=Math.max(...['water','biomass','eps','co2','runoff','vapor','exported'].map(k=>Math.abs(a.state[k]-c.state[k])/(1e-6+Math.max(Math.abs(a.state[k]-s[k]),Math.abs(c.state[k]-s[k])))));
  if(err<=tol||depth===maxDepth){if(err>tol)limited++;return {state:c.state,gross:b.gross+c.gross,cost:b.cost+c.cost};}
  const l=solve(s,half,depth+1),h=solve(l.state,half,depth+1);return {state:h.state,gross:l.gross+h.gross,cost:l.cost+h.cost};
 }
 return {...solve(s,opts,0),calls,limited};
}
