export function plantSurvivalStep(s,{dt,maintenanceRate=.1,baseMortality=.02,starvationMortality=2,plantCN=20,plantCP=200,growthRate=.8,reserveCapacity=Infinity,reserveTarget=0,storageBuildCost=0,storageMaintenance=0,oxygenBudget=Infinity}){
 const p=s.plant;
 if(![dt,maintenanceRate,baseMortality,starvationMortality,plantCN,plantCP,growthRate,storageBuildCost,storageMaintenance,p.carbon,p.supportC??0,p.rootC??0,p.reserveC,p.nitrogen,p.phosphorus,s.deadC,s.deadN,s.deadP,s.resources.co2].every(v=>Number.isFinite(v)&&v>=0)||!plantCN||!plantCP)throw RangeError('plant survival inputs');
 if(!(reserveCapacity>=0)||!Number.isFinite(reserveTarget)||reserveTarget<0||reserveTarget>reserveCapacity)throw RangeError('reserve policy');
 if(!(oxygenBudget>=0))throw RangeError('oxygen budget');
 const support=p.supportC??0,root=p.rootC??0;
 const demand=(p.carbon+support+root)*(maintenanceRate+storageMaintenance*reserveTarget)*dt,resp=Math.min(p.reserveC,demand,oxygenBudget*12.011/31.9988),stress=demand?1-resp/demand:0;
 const f=-Math.expm1(-(baseMortality+starvationMortality*stress)*dt);
 const litter={C:(p.carbon+support+root+p.reserveC-resp)*f,N:p.nitrogen*f,P:p.phosphorus*f};
 const carbon=p.carbon*(1-f),reserve=(p.reserveC-resp)*(1-f),nitrogen=p.nitrogen*(1-f),phosphorus=p.phosphorus*(1-f);
 const growth=Math.min(Math.max(0,reserve-reserveTarget*carbon)/(1+storageBuildCost*reserveTarget),Math.max(0,plantCN*nitrogen-carbon),Math.max(0,plantCP*phosphorus-carbon),carbon*growthRate*dt,storageBuildCost*reserveTarget>0?Math.max(0,oxygenBudget*12.011/31.9988-resp)/(storageBuildCost*reserveTarget):Infinity);
 const buildResp=growth*storageBuildCost*reserveTarget;
 const overflow=Math.max(0,reserve-growth-buildResp-(Number.isFinite(reserveCapacity)?reserveCapacity*(carbon+growth):Infinity) );
 return {state:{...s,plant:{...p,...(p.supportC===undefined?{}:{supportC:support*(1-f)}),...(p.rootC===undefined?{}:{rootC:root*(1-f)}),carbon:carbon+growth,reserveC:Math.max(0,reserve-growth-buildResp-overflow),nitrogen,phosphorus},deadC:s.deadC+litter.C,deadN:s.deadN+litter.N,deadP:s.deadP+litter.P,resources:{...s.resources,co2:s.resources.co2+resp+buildResp,labileC:(s.resources.labileC??0)+overflow}},litter,stress,growth,resp,overflow,buildResp};
}
