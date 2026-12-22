// Isolated nitrogen-limited plant/litter/mineral soil cycle. kg DM/ha and kg N/ha.
export function nutrientStep(s,p,dt){
 const {capacity,moisture,growth=12,senescence=6,mineralization=1.5,nFraction=.015,inputRate=0,lossRate=0}=p;
 const vals=[s.live,s.litter,s.mineral,capacity,moisture,growth,senescence,mineralization,nFraction,inputRate,lossRate,dt];
 if(!vals.every(x=>Number.isFinite(x)&&x>=0)||moisture>1||nFraction<=0||nFraction>1||dt<=0)throw RangeError('nutrient inputs');
 const f=r=>-Math.expm1(-r*dt);
 const target=capacity*moisture;
 const death=Math.max(0,s.live-target)*f(senescence);
 const litter=s.litter+death;
 const decomposed=litter*f(mineralization);
 const input=inputRate*dt;
 const available=s.mineral+decomposed*nFraction+input;
 const loss=available*f(lossRate);
 const potential=Math.max(0,target-s.live)*f(growth);
 const production=Math.min(potential,(available-loss)/nFraction);
 const uptake=production*nFraction;
 const state={live:s.live-death+production,litter:litter-decomposed,mineral:Math.max(0,available-loss-uptake)};
 const total=x=>(x.live+x.litter)*nFraction+x.mineral;
 return {state,production,decomposed,uptake,input,loss,nResidual:total(s)+input-loss-total(state),dmResidual:s.live+s.litter+production-decomposed-state.live-state.litter};
}
