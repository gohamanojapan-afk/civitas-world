// Independent guild kernel. Biomass and substrate kg C; nutrients kg elemental.
// Maintenance uses an explicitly supplied assimilable carbon/oxygen budget.
export function microbialDormancyStep(s,{dt,stress,enterRate=4,wakeRate=4,activeMaintenance=.2,dormantMaintenance=.01,activeMortality=.05,dormantMortality=.005,starvationMortality=2,oxygenPerC=31.9988/12.011}){
 const keys=['active','dormant','substrate','oxygen','co2','deadC','deadN','deadP'];
 if(![...keys.map(k=>s[k]),dt,stress,enterRate,wakeRate,activeMaintenance,dormantMaintenance,activeMortality,dormantMortality,starvationMortality,oxygenPerC].every(v=>Number.isFinite(v)&&v>=0)||stress>1||!oxygenPerC)throw RangeError('dormancy inputs');
 const a=enterRate*stress,b=wakeRate*(1-stress),sum=a+b,total=s.active+s.dormant;
 const active=sum?s.active+(total*b/sum-s.active)*(-Math.expm1(-sum*dt)):s.active;
 const dormant=total-active;
 const demands=[active*activeMaintenance*dt,dormant*dormantMaintenance*dt],demand=demands[0]+demands[1];
 const used=Math.min(demand,s.substrate,s.oxygen/oxygenPerC),fraction=demand?used/demand:1;
 const deaths=[active*(-Math.expm1(-(activeMortality+starvationMortality*(demands[0]>0?1-fraction:0))*dt)),dormant*(-Math.expm1(-(dormantMortality+starvationMortality*(demands[1]>0?1-fraction:0))*dt))];
 const dead=deaths[0]+deaths[1];
 return {state:{...s,active:active-deaths[0],dormant:dormant-deaths[1],substrate:s.substrate-used,oxygen:Math.max(0,s.oxygen-used*oxygenPerC),co2:s.co2+used,deadC:s.deadC+dead,deadN:s.deadN+dead*.1,deadP:s.deadP+dead*.01},maintenance:used,unmetMaintenance:demand-used,dead};
}
