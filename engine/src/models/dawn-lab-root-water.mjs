export function rootWaterStep(s,{dt,rain=0,traits={},surfaceCapacity=1,deepCapacity=2,percolation=1,demandRate=4,evaporationRate=0,transmission=1}){
 const w=s.water;if(![dt,rain,surfaceCapacity,deepCapacity,percolation,demandRate,evaporationRate,transmission,w.surface,w.deep,w.vapor,w.runoff].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('water inputs');
 if(transmission>1)throw RangeError('transmission');
 let surface=w.surface+rain,deep=w.deep,runoff=w.runoff;
 const infiltration=Math.min(surface,Math.max(0,deepCapacity-deep),Math.max(0,surface-surfaceCapacity)+surface*-Math.expm1(-percolation*dt));surface-=infiltration;deep+=infiltration;
 const spill=Math.max(0,surface-surfaceCapacity);surface-=spill;runoff+=spill;
 const evaporation=Math.min(surface,evaporationRate*transmission*dt);surface-=evaporation;
 const ids=Object.keys(s.plants).sort(),plants={},requests=[];
 for(const id of ids){const p=s.plants[id],target=traits[id]?.rootTarget??0,root=p.rootC??0;
 if(![target,root,p.carbon,p.reserveC].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('root inputs');
 const invest=Math.min(Math.max(0,p.reserveC-.1*(p.carbon+(p.supportC??0)+root)*dt),Math.max(0,target*p.carbon-root),.5*p.carbon*dt);
 plants[id]={...p,rootC:root+invest,reserveC:p.reserveC-invest};
 const demand=demandRate*p.carbon*dt,access=p.carbon?Math.min(1,(root+invest)/(.4*p.carbon)):0;
 requests.push({id,demand,access});
 }
 const sum=requests.reduce((a,b)=>a+b.demand,0),scale=sum?Math.min(1,surface/sum):0;
 const residual=requests.map(q=>({...q,shallow:q.demand*scale,deepDemand:q.demand*(1-scale)*q.access}));
 const d=residual.reduce((a,b)=>a+b.deepDemand,0),ds=d?Math.min(1,deep/d):0,moisture={};let used=0;
 for(const q of residual){const v=q.deepDemand*ds;surface-=q.shallow;deep-=v;used+=q.shallow+v;moisture[q.id]=q.demand?Math.min(1,(q.shallow+v)/q.demand):0;}
 return {state:{...s,plants,water:{surface:Math.max(0,surface),deep:Math.max(0,deep),runoff,vapor:w.vapor+used+evaporation}},moisture,used,evaporation};
}
