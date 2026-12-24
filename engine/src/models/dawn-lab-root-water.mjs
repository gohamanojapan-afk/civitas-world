// Soil depth and fracture access are dimensionless experimental geometry.
export function rootHabitatAccess(reach,depth,soilDepth,fractureAccess){
 if(![reach,depth,soilDepth,fractureAccess].every(v=>Number.isFinite(v)&&v>=0)||fractureAccess>1)throw RangeError('root habitat');
 const soilReach=Math.min(reach,soilDepth),rockReach=Math.max(0,reach-soilDepth);
 const soilPath=soilReach>0?Math.exp(-Math.max(0,depth-soilReach)/.2):0;
 const rockPath=rockReach>0?fractureAccess*Math.exp(-Math.max(0,depth-reach)/.2):0;
 return Math.max(soilPath,rockPath);
}
export function rootWaterStep(s,{dt,rain=0,traits={},surfaceCapacity=1,deepCapacity=2,percolation=1,demandRate=4,evaporationRate=0,transmission=1,simultaneous=false,waterHalf=.05,energyRate=2,absorbedFractions=null,hydrology=null,infiltrationMode='legacy',rootHabitat=null,surfaceSources=null,rainSources=null}){
 const w=s.water;if(![dt,rain,surfaceCapacity,deepCapacity,percolation,demandRate,evaporationRate,transmission,waterHalf,energyRate,w.surface,w.deep,w.vapor,w.runoff].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('water inputs');
 if(transmission>1||waterHalf===0)throw RangeError('transmission');
 let surface=w.surface+rain,deep=w.deep,runoff=w.runoff;
 if(!['legacy','continuous','bounded'].includes(infiltrationMode))throw RangeError('infiltration mode');
 let infiltration;
 if(infiltrationMode==='bounded'){
  // Exact reservoir with constant input, finite drainage and a hard surface cap.
  const initial=Math.min(w.surface,surfaceCapacity),x=percolation*dt,q=dt?rain/dt:0;
  const decay=-Math.expm1(-x),end=initial*(1-decay)+rain*(x?decay/x:1);
  let potential=initial+rain-end;
  if(dt&&end>surfaceCapacity&&q>percolation*surfaceCapacity){
   const hit=percolation?Math.log1p(percolation*(surfaceCapacity-initial)/(q-percolation*surfaceCapacity))/percolation:(surfaceCapacity-initial)/q;
   const t=Math.max(0,Math.min(dt,hit)),d=-Math.expm1(-percolation*t);
   const at=initial*(1-d)+q*t*(percolation*t?d/(percolation*t):1);
   potential=initial+q*t-at+percolation*surfaceCapacity*(dt-t);
  }
  infiltration=Math.min(surface,Math.max(0,deepCapacity-deep),Math.max(0,potential));
 }else if(infiltrationMode==='continuous'){
  // Uniform input over dt, exact linear drainage before capacity clipping.
  const x=percolation*dt, decay=-Math.expm1(-x), retained=x?decay/x:1;
  const initial=Math.min(w.surface,surfaceCapacity), excess=w.surface-initial;
  const unconstrained=initial*(1-decay)+rain*retained;
  // Drainage is limited by the receiving stock and surface capacity.
  const potential=Math.max(0,initial+rain-unconstrained);
  infiltration=Math.min(surface,Math.max(0,deepCapacity-deep),potential);
 }else infiltration=Math.min(surface,Math.max(0,deepCapacity-deep),Math.max(0,surface-surfaceCapacity)+surface*-Math.expm1(-percolation*dt));
 surface-=infiltration;deep+=infiltration;
 const spill=Math.max(0,surface-surfaceCapacity);surface-=spill;runoff+=spill;
 const depth=()=>hydrology?Math.max(0,hydrology.surfaceElevation-hydrology.base-deep/hydrology.yield):0;
 if(hydrology&&(![hydrology.surfaceElevation,hydrology.base,hydrology.yield,hydrology.capillaryRate,hydrology.capillaryLength].every(Number.isFinite)||hydrology.yield<=0||hydrology.capillaryRate<0||hydrology.capillaryLength<=0))throw RangeError('hydrology');
 const capillary=hydrology&&surfaceCapacity>0?Math.min(deep,Math.max(0,surfaceCapacity-surface),hydrology.capillaryRate*Math.exp(-depth()/hydrology.capillaryLength)*Math.max(0,1-surface/surfaceCapacity)*dt):0;deep-=capillary;surface+=capillary;
 const preUptakeSurface=surface;
 // Last pathway tracer: well-mixed surface reservoir; capillary resets origin.
 let sourceStock=null,sourceUptake=null,sourceEvaporation=null;
 if(surfaceSources){
  const keys=['rain','capillary','other'];
  const input=rainSources??{rain,capillary:0,other:0};
  if(Math.abs(keys.reduce((a,k)=>a+(surfaceSources[k]??0),0)-w.surface)>1e-10||Math.abs(keys.reduce((a,k)=>a+(input[k]??0),0)-rain)>1e-10)throw RangeError('source balance');
  const before=w.surface+rain,remain=surface-capillary;
  sourceStock=Object.fromEntries(keys.map(k=>[k,(before?(surfaceSources[k]??0)+(input[k]??0):0)*(before?remain/before:0)+(k==='capillary'?capillary:0)]));
 }
 const potential=evaporationRate*transmission*dt;
 let evaporation=simultaneous?Math.min(potential,energyRate*transmission*dt)*surface/(surface+waterHalf):Math.min(surface,potential);
 if(!simultaneous)surface-=evaporation;
 const ids=Object.keys(s.plants).sort(),plants={},requests=[];let rootRespiration=0;
 for(const id of ids){const p=s.plants[id],target=traits[id]?.rootTarget??0,root=p.rootC??0;
 if(![target,root,p.carbon,p.reserveC].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('root inputs');
 const resistance=rootHabitat?.growthResistance??0;if(!Number.isFinite(resistance)||resistance<0)throw RangeError('growth resistance');
 const cost=1+resistance*(1-(rootHabitat?.fractureAccess??0))*Math.max(0,1-(rootHabitat?.soilDepth??1)/(.15+4*target));
 const invest=Math.min(Math.max(0,p.reserveC-.1*(p.carbon+(p.supportC??0)+root)*dt)/cost,Math.max(0,target*p.carbon-root),.5*p.carbon*dt);
 rootRespiration+=invest*(cost-1);
 plants[id]={...p,rootC:root+invest,reserveC:p.reserveC-invest*cost};
 const demand=absorbedFractions?Math.min(demandRate*p.carbon*dt,energyRate*dt*(absorbedFractions[id]??0)):demandRate*p.carbon*dt,rootRatio=p.carbon?(root+invest)/p.carbon:0,reach=.15+4*rootRatio,access=hydrology?Math.min(1,.15+rootRatio/.4)*Math.exp(-Math.max(0,depth()-reach)/.2):Math.min(1,rootRatio/.4);
 const habitatAccess=rootHabitat&&hydrology?Math.min(1,.15+rootRatio/.4)*rootHabitatAccess(reach,depth(),rootHabitat.soilDepth,rootHabitat.fractureAccess):access;
 requests.push({id,demand,access:habitatAccess,reach});
 }
 const demandTotal=requests.reduce((a,b)=>a+b.demand,0);
 const energyScale=simultaneous&&demandTotal?Math.min(1,energyRate*(1-transmission)*dt/demandTotal):1;
 for(const q of requests){q.original=q.demand;q.demand*=energyScale;}
 const sum=requests.reduce((a,b)=>a+b.demand,0)+(simultaneous?evaporation:0),scale=sum?Math.min(1,surface/sum):0;
 if(simultaneous){evaporation*=scale;surface-=evaporation;}
 const residual=requests.map(q=>({...q,shallow:q.demand*scale,deepDemand:q.demand*(1-scale)*q.access}));
 const d=residual.reduce((a,b)=>a+b.deepDemand,0),ds=d?Math.min(1,deep/d):0,moisture={};let used=0,deepUsed=0;
 for(const q of residual){const v=q.deepDemand*ds;surface-=q.shallow;deep-=v;deepUsed+=v;used+=q.shallow+v;moisture[q.id]=q.demand?Math.min(1,(q.shallow+v)/q.demand):1;}
 if(sourceStock){const shallow=used-deepUsed;sourceUptake={};sourceEvaporation={};for(const k of Object.keys(sourceStock)){const fraction=preUptakeSurface?sourceStock[k]/preUptakeSurface:0;sourceUptake[k]=shallow*fraction;sourceEvaporation[k]=evaporation*fraction;sourceStock[k]=Math.max(0,sourceStock[k]-sourceUptake[k]-sourceEvaporation[k]);}}
 return {sourceStock,sourceUptake,sourceEvaporation,state:{...s,...(rootRespiration?{resources:{...s.resources,co2:s.resources.co2+rootRespiration}}:{}),plants,water:{surface:Math.max(0,surface),deep:Math.max(0,deep),runoff,vapor:w.vapor+used+evaporation}},moisture,rootRespiration,used,deepUsed,evaporation,capillary,infiltration,preUptakeSurface,waterTableDepth:depth(),rootDepth:Object.fromEntries(requests.map(q=>[q.id,q.reach]))};
}
