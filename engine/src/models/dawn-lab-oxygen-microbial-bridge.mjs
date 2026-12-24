import {oxygenThreeCompetition} from './dawn-lab-oxygen-three-nonlinear.mjs';
import {oxygenCompetition} from './dawn-lab-oxygen-competition.mjs';
import {simultaneousMicrobialStep as microbial} from './dawn-lab-microbial-simultaneous.mjs';
// Experimental two-reservoir bridge. Pilot estimates substrate-limited reaction capacities.
// Oxygen solver predicts transfer and ceilings, but only microbial kernel actually consumes oxygen.
export function oxygenMicrobialStep(s,supply,{dt,a,b,half=.001,tolerance=1e-8,moisture=1,oxygenActivity=s.oxygen,fixation=true,plantGrowthDemand=0,pore=null,c=0,d=0}){
 const opts={dt,moisture,oxygenActivity,fixation,plantGrowthDemand};
 const pilot=microbial({...s,oxygen:Number.MAX_VALUE},opts);
 const guilds=pilot.allocation.allocations.filter(x=>'oxygen' in x.used).map(x=>({id:x.id,vmax:x.used.oxygen/dt,half}));
 for(const x of pilot.growthAllocation.allocations)if('oxygen' in x.used)guilds.push({id:'growth:'+x.id,vmax:x.used.oxygen/dt,half});
 const predicted=pore===null?oxygenCompetition({air:supply,water:s.oxygen},{dt,a,b,guilds,tolerance}):oxygenThreeCompetition({air:supply,pore,water:s.oxygen},{dt,a,b,c,d,guilds,tolerance});
 const consumed=Object.values(predicted.used).reduce((x,y)=>x+y,0);
 const available=predicted.water+(pore===null?predicted.consumed:consumed);
 const z=microbial({...s,oxygen:available},{...opts,oxygenBudgets:predicted.used,growthOxygenBudgets:Object.fromEntries(Object.entries(predicted.used).filter(([k])=>k.startsWith('growth:')).map(([k,v])=>[k.slice(7),v]))});
 return {...z,supply:predicted.air,...(pore===null?{}:{pore:predicted.pore}),predicted,oxygenConsumed:available-z.state.oxygen};
}
