// Carbon stocks in kg C/m2, time in years. No spontaneous microbial creation.
export function microbialCycleStep(state,{litter=0,moisture=0,dt,uptakeRate=4,halfSaturation=.1,yieldFraction=.4,mortality=.5,dryMortality=.2}){
 const {detritus,microbes}=state;
 if(![detritus,microbes,litter,moisture,dt,uptakeRate,halfSaturation,yieldFraction,mortality,dryMortality].every(v=>Number.isFinite(v)&&v>=0)||moisture>1||yieldFraction>1||dt<=0||halfSaturation<=0)throw RangeError('microbial inputs');
 const death=microbes*(-Math.expm1(-(mortality*moisture+dryMortality*(1-moisture))*dt));
 const substrate=detritus+litter+death;
 const surviving=microbes-death;
 const consumed=Math.min(substrate,uptakeRate*surviving*moisture*substrate/(halfSaturation+substrate)*dt);
 const growth=consumed*yieldFraction;
 const respiration=consumed-growth;
 const next={detritus:substrate-consumed,microbes:surviving+growth};
 return {state:next,death,consumed,growth,respiration,residual:detritus+microbes+litter-next.detritus-next.microbes-respiration};
}
