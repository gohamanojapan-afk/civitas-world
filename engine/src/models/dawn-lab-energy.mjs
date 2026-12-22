// Energy in kg of reference-food energy equivalent per ha; not dry mass.
// Maintenance has priority, reproduction uses current surplus, reserve buffers deficits.
export function energyDemography({animals, reserve, foodEnergy, foodN},p,dt){
 const {intake=365,birth=.5,death=.1,starvation=1.5,bodyN=1,maintenanceFraction=.7,reserveDays=60,birthEnergy=100}=p;
 if(![animals,reserve,foodEnergy,foodN,intake,birth,death,starvation,bodyN,maintenanceFraction,reserveDays,birthEnergy,dt].every(x=>Number.isFinite(x)&&x>=0)||!dt||!bodyN||!birthEnergy||!intake||!maintenanceFraction||maintenanceFraction>1)throw RangeError('energy inputs');
 const need=animals*intake*maintenanceFraction*dt;
 const maintenance=Math.min(need,foodEnergy+reserve);
 const deficit=need?1-maintenance/need:0;
 const draw=Math.min(reserve,Math.max(0,maintenance-foodEnergy));
 const surplus=Math.max(0,foodEnergy-maintenance);
 const deaths=animals*(-Math.expm1(-(death+starvation*deficit)*dt));
 const survivors=animals-deaths;
 const births=Math.min(survivors*birth*dt,foodN/bodyN,surplus/birthEnergy);
 const reproduction=births*birthEnergy;
 const remaining=reserve-draw;
 const deadReserve=animals?remaining*deaths/animals:remaining;
 const capacity=(survivors+births)*intake*maintenanceFraction*reserveDays/365;
 const nextReserve=Math.max(0,Math.min(capacity,remaining-deadReserve+surplus-reproduction));
 const dissipated=Math.max(0,remaining-deadReserve+surplus-reproduction-nextReserve);
 return {animals:survivors+births,reserve:nextReserve,births,deaths,maintenance,deficit,draw,reproduction,deadReserve,dissipated,energyResidual:reserve+foodEnergy-maintenance-reproduction-deadReserve-dissipated-nextReserve};
}
