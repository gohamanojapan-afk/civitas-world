import {anaerobicStep,totals,moistureResponse} from './dawn-lab-rock-anaerobic.mjs';
// CH2O + H2O -> CO2 + 2 H2; reference energy release 6 kJ/mol C.
// Fermenter growth retains substrate carbon, with no additional energy creation.
export function recyclingTotals(s){return totals({...s,dead:s.dead+s.fermenter+(s.fermenterDormant??0)});}
export function recyclingStep(s,{dt,recycle=true,maintenance=10,aw=1,minimumAw=.85,fermenterMinimumAw=.85,dryDeath=.2}){
 const z=anaerobicStep(s,{dt,maintenance,dormantActivity:.02,aw,minimumAw,dryDeath}),x=z.state;
 const moisture=moistureResponse(aw,fermenterMinimumAw),dry=1-moisture;
 x.fermenterDormant??=0;
 const q=recycle?Math.min(x.dead,x.water,x.fermenter*2*dt*moisture):0;
 x.dead-=q;x.water-=q;x.co2+=q;x.h2+=2*q;
 const available=6*q, demand=x.fermenter*.1*dt, used=Math.min(available,demand);
 // Growth transfers existing organic matter; no new elemental inventory is created.
 const growth=Math.min(x.dead,(available-used)/500);
 x.dead-=growth;x.fermenter+=growth;
 x.n+=.1*q;x.p+=.01*q;x.heat+=available;
 const stress=demand?1-used/demand:0;
 const sleep=x.fermenter*(-Math.expm1(-4*dry*dt));
 const awake=x.fermenterDormant*(-Math.expm1(-2*moisture*(1-stress)*dt));
 x.fermenter+=awake-sleep;x.fermenterDormant+=sleep-awake;
 const death=x.fermenter*(-Math.expm1(-(.01+.2*stress+dryDeath*dry)*dt));
 const dormantDeath=x.fermenterDormant*(-Math.expm1(-(.005+.1*dryDeath*dry)*dt));
 x.fermenter-=death;x.fermenterDormant-=dormantDeath;x.dead+=death+dormantDeath;
 // Separate the two guilds' energy budgets for drought/recovery diagnostics.
 return {state:x,fixed:z.fixed,fermented:q,growth,unmet:z.unmet,
  energyBudget:{redoxMaintenanceUsed:z.used,redoxMaintenanceUnmet:z.unmet,
   fermentationReleased:available,fermenterMaintenanceDemand:demand,
   fermenterMaintenanceUsed:used,fermenterMaintenanceUnmet:demand-used,
   fermentationHeat:available},fermenterDeath:death+dormantDeath,redoxDeath:z.death,redoxSleep:z.sleep,redoxAwake:z.awake,fermenterSleep:sleep,fermenterAwake:awake};
}
