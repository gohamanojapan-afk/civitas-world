// All stocks kg elemental P / m2. Rates per year, provisional.
// Simultaneous transfers from initial stocks; newly released P is available next step.
export function phosphorusStep(s,{dt,moisture=1,weathering=.001,sorption=2,desorption=.1,capacity=.1,solubilization=0}={}){
 const keys=['mineral','dissolved','sorbed','organic'];
 if(![...keys.map(k=>s[k]),dt,moisture,weathering,sorption,desorption,capacity,solubilization].every(v=>Number.isFinite(v)&&v>=0)||!dt||moisture>1)throw RangeError('phosphorus inputs');
 const fraction=r=>-Math.expm1(-r*moisture*dt);
 const weathered=s.mineral*fraction(weathering);
 const released=s.sorbed*fraction(desorption+solubilization);
 const vacant=Math.max(0,capacity-s.sorbed);
 const adsorbed=Math.min(vacant,s.dissolved*fraction(sorption*(capacity?vacant/capacity:0)));
 const state={...s,mineral:s.mineral-weathered,dissolved:s.dissolved-adsorbed+weathered+released,sorbed:s.sorbed-released+adsorbed};
 const sum=x=>keys.reduce((a,k)=>a+x[k],0);
 return {state,flux:{weathered,released,adsorbed},residual:sum(s)-sum(state)};
}
