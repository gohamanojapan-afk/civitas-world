import {rootCarbonStep} from './dawn-lab-root-carbon.mjs';
import {microbialCommunityStep} from './dawn-lab-microbial-community.mjs';
import {poolNames} from './dawn-lab-organic-pools.mjs';
// Shared CO2 carbon reservoir; local oxygen finite. No external matter inputs.
export function rootCommunityStep(s,{dt,assimilation,exudateFraction=.2,moisture=1,plantMortality=.05,starvationRate=1,nitratePreference=.5}={}){
 if(![plantMortality,starvationRate].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('mortality');
 const stocks=x=>{const b=Object.values(x.biomass).reduce((a,v)=>a+v,0),p=k=>poolNames.reduce((a,q)=>a+x.pools[q][k],0);return {C:x.plant+x.reserve+x.co2+b+p('C'),N:x.plant*.025+b*.1+p('N')+x.ammonium+x.nitrite+x.nitrate+x.atmosphere,P:x.plant*.002+b*.01+p('P')+x.phosphate};};
 const before=stocks(s);
 const root=rootCarbonStep({plant:s.plant,reserve:s.reserve,atmosphericC:s.co2,labileC:s.pools.labile.C,ammonium:s.ammonium,nitrate:s.nitrate,phosphate:s.phosphate},{dt,assimilation,exudateFraction,nitratePreference});
 const p=root.state;
 const pools=Object.fromEntries(poolNames.map(k=>[k,{...s.pools[k]}]));
 pools.labile.C=p.labileC;
 const shortage=root.maintenance+root.unmetMaintenance?root.unmetMaintenance/(root.maintenance+root.unmetMaintenance):0;
 const fraction=-Math.expm1(-(plantMortality+starvationRate*shortage)*dt);
 const death=p.plant*fraction,reserveDeath=p.reserve*fraction;
 pools.structural.C+=death;pools.structural.N+=death*.025;pools.structural.P+=death*.002;pools.labile.C+=reserveDeath;
 const micro=microbialCommunityStep({...s,plant:p.plant-death,reserve:p.reserve-reserveDeath,co2:p.atmosphericC,ammonium:p.ammonium,nitrate:p.nitrate,phosphate:p.phosphate,pools},{dt,moisture});
 const next=micro.state,after=stocks(next);
 return {state:next,root,flux:micro.flux,death,residual:Object.fromEntries(['C','N','P'].map(k=>[k,before[k]-after[k]]))};
}
