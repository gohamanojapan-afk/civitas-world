export function plantSurvivalStep(s,{dt,maintenanceRate=.1,baseMortality=.02,starvationMortality=2,plantCN=20,plantCP=200,growthRate=.8,reserveCapacity=Infinity,reserveTarget=0}){
 const p=s.plant;
 if(![dt,maintenanceRate,baseMortality,starvationMortality,plantCN,plantCP,growthRate,p.carbon,p.reserveC,p.nitrogen,p.phosphorus,s.deadC,s.deadN,s.deadP,s.resources.co2].every(v=>Number.isFinite(v)&&v>=0)||!plantCN||!plantCP)throw RangeError('plant survival inputs');
 if(!(reserveCapacity>=0)||!Number.isFinite(reserveTarget)||reserveTarget<0||reserveTarget>reserveCapacity)throw RangeError('reserve policy');
 const demand=p.carbon*maintenanceRate*dt,resp=Math.min(p.reserveC,demand),stress=demand?1-resp/demand:0;
 const f=-Math.expm1(-(baseMortality+starvationMortality*stress)*dt);
 const litter={C:(p.carbon+p.reserveC-resp)*f,N:p.nitrogen*f,P:p.phosphorus*f};
 const carbon=p.carbon*(1-f),reserve=(p.reserveC-resp)*(1-f),nitrogen=p.nitrogen*(1-f),phosphorus=p.phosphorus*(1-f);
 const growth=Math.min(Math.max(0,reserve-reserveTarget*carbon),Math.max(0,plantCN*nitrogen-carbon),Math.max(0,plantCP*phosphorus-carbon),carbon*growthRate*dt);
 const overflow=Math.max(0,reserve-growth-reserveCapacity*(carbon+growth));
 return {state:{...s,plant:{...p,carbon:carbon+growth,reserveC:reserve-growth-overflow,nitrogen,phosphorus},deadC:s.deadC+litter.C,deadN:s.deadN+litter.N,deadP:s.deadP+litter.P,resources:{...s.resources,co2:s.resources.co2+resp,labileC:(s.resources.labileC??0)+overflow}},litter,stress,growth,resp,overflow};
}
