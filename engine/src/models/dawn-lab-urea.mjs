// kg elemental N in urea; kg elemental inorganic C/N; kg molecular water.
// Lumped hydrolysis. NH3/NH4 and CO2/bicarbonate partition not modeled.
export function ureaHydrolysisStep(s,{dt,rate=4,activity=1}){
 const keys=['ureaN','water','inorganicC','ammoniacalN','reactedWater'];
 if(![...keys.map(k=>s[k]),dt,rate,activity].every(v=>Number.isFinite(v)&&v>=0)||activity>1)throw RangeError('urea inputs');
 const q=Math.min(s.ureaN*(-Math.expm1(-rate*activity*dt)),s.water*28/18);
 const waterUsed=Math.min(s.water,q*18/28);
 return {state:{...s,ureaN:s.ureaN-q,water:s.water-waterUsed,inorganicC:s.inorganicC+q*12/28,ammoniacalN:s.ammoniacalN+q,reactedWater:s.reactedWater+waterUsed},released:{N:q,C:q*12/28,water:waterUsed}};
}

// Opt-in neutral molecular hydrolysis; ammoniacalN denotes NH3, inorganicC denotes CO2.
// reactedWater is a cumulative diagnostic, not an additional physical stock.
export function ureaHydrolysisChemistryStep(s,{dt,rate=4,activity=1}={}){
 const keys=['ureaN','water','inorganicC','ammoniacalN','reactedWater'];
 const valid=v=>Number.isFinite(v)&&v>=0;
 if(![...keys.map(k=>s[k]),dt,rate,activity].every(valid)||activity>1)throw RangeError('urea chemistry inputs');
 const c=12.011/(2*14.007),w=18.0154/(2*14.007);
 const q=Math.min(s.ureaN*(-Math.expm1(-rate*activity*dt)),s.water/w);
 const waterUsed=Math.min(s.water,q*w);
 const state={...s,ureaN:s.ureaN-q,water:s.water-waterUsed,inorganicC:s.inorganicC+q*c,ammoniacalN:s.ammoniacalN+q,reactedWater:s.reactedWater+waterUsed};
 if(!keys.every(k=>valid(state[k])))throw RangeError('urea chemistry overflow');
 return {state,released:{N:q,C:q*c,water:waterUsed}};
}
