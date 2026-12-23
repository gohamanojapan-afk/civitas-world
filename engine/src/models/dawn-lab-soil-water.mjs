// Local water depth in mm, rates per year; no water creation.
export function soilWaterStep(s,p,dt){
 const {rain=0,capacity=100,infiltration=600,pet=600,drainage=2,fieldFraction=.6,baseflow=.1,surfaceEvap=200}=p;
 if(![s.surface,s.soil,s.ground,rain,capacity,infiltration,pet,drainage,fieldFraction,baseflow,surfaceEvap,dt].every(v=>Number.isFinite(v)&&v>=0)||!capacity||!dt||fieldFraction>1||s.soil>capacity)throw RangeError('water inputs');
 const input=rain*dt;let surface=s.surface+input,soil=s.soil,ground=s.ground;
 const infiltrated=Math.min(surface,capacity-soil,infiltration*dt);surface-=infiltrated;soil+=infiltrated;
 const evaporation=Math.min(surface,surfaceEvap*dt);surface-=evaporation;
 // Optional vegetation partitions potential ET; omitted parameters preserve legacy flux.
 const cover=p.vegetationCover??0, access=p.rootAccess??1;
 if(![cover,access].every(v=>Number.isFinite(v)&&v>=0&&v<=1))throw RangeError('vegetation inputs');
 const demand=pet*dt*soil/capacity;
 const soilEvaporation=Math.min(soil,demand*(1-cover));
 const transpiration=Math.min(soil-soilEvaporation,demand*cover*access);
 const et=soilEvaporation+transpiration;soil-=et;
 const drained=Math.min(soil,Math.max(0,soil-capacity*fieldFraction)*(-Math.expm1(-drainage*dt)));soil-=drained;ground+=drained;
 const out=ground*(-Math.expm1(-baseflow*dt));ground-=out;
 const state={surface,soil,ground};
 return {state,input,infiltrated,evaporation,et,soilEvaporation,transpiration,drained,out,residual:s.surface+s.soil+s.ground+input-surface-soil-ground-evaporation-et-out};
}

// Refined wrapper: bounded surface storage, explicit runoff, fixed maximum internal step.
// Overflow occurs after each internal flux step; rain rate held constant within caller step.
export function refinedSoilWaterStep(s,p,dt){
 const {surfaceCapacity=50,maxStep=1/3072,...base}=p;
 if(!Number.isFinite(dt)||dt<=0||!Number.isFinite(maxStep)||maxStep<=0||!Number.isFinite(surfaceCapacity)||surfaceCapacity<0)throw RangeError('refinement inputs');
 const n=Math.ceil(dt/maxStep),h=dt/n;
 if(n>1000000)throw RangeError('too many substeps');
 let state={...s},tot={input:0,infiltrated:0,evaporation:0,et:0,soilEvaporation:0,transpiration:0,drained:0,out:0,runoff:0};
 for(let i=0;i<n;i++){
  const z=soilWaterStep(state,base,h);state=z.state;
  const runoff=Math.max(0,state.surface-surfaceCapacity);state.surface-=runoff;
  for(const k of Object.keys(tot))tot[k]+=k==='runoff'?runoff:z[k];
 }
 return {state,...tot,residual:s.surface+s.soil+s.ground+tot.input-state.surface-state.soil-state.ground-tot.evaporation-tot.et-tot.out-tot.runoff};
}
