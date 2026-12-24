// All stocks kg elemental C,N,P per m2. Oxygen and gas coupling deferred.
// Gross assimilation is a potential transfer from atmospheric carbon, not free carbon.
export function rootCarbonStep(s,{dt,assimilation,maintenanceRate=.05,exudateFraction=.2,storageFraction=.1,nRatio=.025,pRatio=.002,nitratePreference=.5,oxygenBudget=Infinity}={}){
 const valid=x=>Number.isFinite(x)&&x>=0;
 const keys=['plant','reserve','atmosphericC','labileC','ammonium','phosphate'];
 const nitrate=s.nitrate??0;
 if(!valid(nitrate)||!valid(nitratePreference)||nitratePreference>1||!keys.every(k=>valid(s[k]))||![dt,assimilation,maintenanceRate,exudateFraction,storageFraction,nRatio,pRatio].every(valid)||!dt||exudateFraction+storageFraction>1)throw RangeError('root carbon inputs');
 const fixed=Math.min(s.atmosphericC,assimilation);
 const maintenanceDemand=s.plant*maintenanceRate*dt;
 if(!(oxygenBudget>=0))throw RangeError('oxygen budget');
 const maintenance=Math.min(fixed+s.reserve,maintenanceDemand,oxygenBudget*12.011/31.9988+fixed);
 const fromFixed=Math.min(fixed,maintenance),fromReserve=maintenance-fromFixed;
 const available=fixed-fromFixed;
 const exudate=available*exudateFraction;
 const growthDemand=available*(1-exudateFraction-storageFraction);
 const growth=Math.min(growthDemand,nRatio?(s.ammonium+nitrate)/nRatio:Infinity,pRatio?s.phosphate/pRatio:Infinity);
 const stored=available-exudate-growth;
 const need=growth*nRatio;
 const nitrateUsed=Math.min(nitrate,Math.max(need-s.ammonium,need*nitratePreference));
 const ammoniumUsed=need-nitrateUsed;
 const next={...s,plant:s.plant+growth,reserve:s.reserve-fromReserve+stored,atmosphericC:s.atmosphericC-fixed+maintenance,labileC:s.labileC+exudate,ammonium:Math.max(0,s.ammonium-ammoniumUsed),phosphate:Math.max(0,s.phosphate-growth*pRatio)};
 if(s.nitrate!==undefined)next.nitrate=Math.max(0,nitrate-nitrateUsed);
 const stocks=x=>({C:x.plant+x.reserve+x.atmosphericC+x.labileC,N:x.plant*nRatio+x.ammonium+(x.nitrate??0),P:x.plant*pRatio+x.phosphate});
 const a=stocks(s),b=stocks(next);
 return {state:next,fixed,maintenance,unmetMaintenance:maintenanceDemand-maintenance,exudate,growth,stored,nitrateUsed,ammoniumUsed,residual:Object.fromEntries(['C','N','P'].map(k=>[k,a[k]-b[k]]))};
}
