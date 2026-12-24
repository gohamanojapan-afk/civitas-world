import {anaerobicStep,totals} from './dawn-lab-rock-anaerobic.mjs';
// CH2O + H2O -> CO2 + 2 H2; reference energy release 6 kJ/mol C.
// Fermenter growth retains substrate carbon, with no additional energy creation.
export function recyclingTotals(s){return totals({...s,dead:s.dead+s.fermenter});}
export function recyclingStep(s,{dt,recycle=true,maintenance=10}){
 const z=anaerobicStep(s,{dt,maintenance,dormantActivity:.02}),x=z.state;
 const q=recycle?Math.min(x.dead,x.water,x.fermenter*2*dt):0;
 x.dead-=q;x.water-=q;x.co2+=q;x.h2+=2*q;
 const available=6*q, demand=x.fermenter*.1*dt, used=Math.min(available,demand);
 // Growth transfers existing organic matter; no new elemental inventory is created.
 const growth=Math.min(x.dead,(available-used)/500);
 x.dead-=growth;x.fermenter+=growth;
 x.n+=.1*q;x.p+=.01*q;x.heat+=available;
 const stress=demand?1-used/demand:0;
 const death=x.fermenter*(-Math.expm1(-(.01+.2*stress)*dt));
 x.fermenter-=death;x.dead+=death;
 // Separate the two guilds' energy budgets for drought/recovery diagnostics.
 return {state:x,fixed:z.fixed,fermented:q,growth,unmet:z.unmet,
  energyBudget:{redoxMaintenanceUsed:z.used,redoxMaintenanceUnmet:z.unmet,
   fermentationReleased:available,fermenterMaintenanceDemand:demand,
   fermenterMaintenanceUsed:used,fermenterMaintenanceUnmet:demand-used,
   fermentationHeat:available},fermenterDeath:death};
}
