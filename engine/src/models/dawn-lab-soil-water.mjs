// Local water depth in mm, rates per year; no water creation.
export function soilWaterStep(s,p,dt){
 const {rain=0,capacity=100,infiltration=600,pet=600,drainage=2,fieldFraction=.6,baseflow=.1,surfaceEvap=200}=p;
 if(![s.surface,s.soil,s.ground,rain,capacity,infiltration,pet,drainage,fieldFraction,baseflow,surfaceEvap,dt].every(v=>Number.isFinite(v)&&v>=0)||!capacity||!dt||fieldFraction>1||s.soil>capacity)throw RangeError('water inputs');
 const input=rain*dt;let surface=s.surface+input,soil=s.soil,ground=s.ground;
 const infiltrated=Math.min(surface,capacity-soil,infiltration*dt);surface-=infiltrated;soil+=infiltrated;
 const evaporation=Math.min(surface,surfaceEvap*dt);surface-=evaporation;
 const et=Math.min(soil,pet*dt*soil/capacity);soil-=et;
 const drained=Math.min(soil,Math.max(0,soil-capacity*fieldFraction)*(-Math.expm1(-drainage*dt)));soil-=drained;ground+=drained;
 const out=ground*(-Math.expm1(-baseflow*dt));ground-=out;
 const state={surface,soil,ground};
 return {state,input,infiltrated,evaporation,et,drained,out,residual:s.surface+s.soil+s.ground+input-surface-soil-ground-evaporation-et-out};
}
