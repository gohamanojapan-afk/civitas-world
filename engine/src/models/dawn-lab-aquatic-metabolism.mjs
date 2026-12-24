import {emptyHabitat,mobileTotals} from './dawn-lab-aqueous-network.mjs';
import {necromassStep} from './dawn-lab-microbial-necromass.mjs';
import {autonomousSurvivalStep} from './dawn-lab-microbial-autonomous-survival.mjs';
import {growthBudgetStep} from './dawn-lab-microbial-growth-budget.mjs';
export function reactiveHabitat(names){
 const s=emptyHabitat(names);
 return {...s,resources:{...s.resources,co2:0,n2:0,oxygen:0},deadC:0,deadN:0,deadP:0};
}
export function aquaticTotals(s){
 const v=mobileTotals(s);
 return [v[0]+(s.resources.co2??0)+(s.deadC??0),v[1]+(s.resources.n2??0)+(s.deadN??0),v[2]+(s.deadP??0),v[3]];
}
// Provisional O2 concentration kg/m3 and rate /year, finite water stock; prescribed
// gas exchange boundary, not a closed elemental oxygen or energy model.
// Deep maintenance uses the existing W3 low-metabolism refugia parameters.
const habitat={
 ground:{oxygen:.001,exchange:4,maintenance:.005,dormant:.00025,growth:.15},
 lake:{oxygen:.008,exchange:24,maintenance:.2,dormant:.01,growth:1},
 river:{oxygen:.008,exchange:48,maintenance:.2,dormant:.01,growth:1},
 ocean:{oxygen:.006,exchange:4,maintenance:.2,dormant:.01,growth:1}
};
export function aquaticMetabolismStep(s,{dt,volume,area,temp,kind}){
 const c=habitat[kind];
 if(!c||![dt,volume,area,temp].every(Number.isFinite)||dt<=0||volume<0||area<=0)throw RangeError('aquatic metabolism');
 const target=c.oxygen*volume/area;
 const exchange=(target-s.resources.oxygen)*(-Math.expm1(-c.exchange*dt));
 let x={...s,resources:{...s.resources,oxygen:s.resources.oxygen+exchange}};
 const oxygenBefore=x.resources.oxygen,wet=volume>0?1:0,h=dt*2**((temp-20)/10);
 let released=0,growth=0,death=0,maintained=0;
 if(mobileTotals(x)[3]>0){
  const d=necromassStep(x,{dt:h,moisture:wet});
  released=d.released.C;
  const m=autonomousSurvivalStep(d.state,{dt:h,environmentStress:1-wet,activeMaintenance:c.maintenance,dormantMaintenance:c.dormant});
  death=Object.values(m.deadByGuild).reduce((a,v)=>a+v,0);
  maintained=m.maintenance.reduce((a,v)=>a+v.supplied,0);
  const g=growthBudgetStep(m.state,{dt:h,maintenance:m.maintenance,maxGrowthRate:c.growth*wet});
  growth=Object.values(g.growth).reduce((a,v)=>a+v,0);
  x=g.state;
 }
 const consumed=oxygenBefore-x.resources.oxygen;
 if(![...Object.values(x.resources),x.deadC,x.deadN,x.deadP,...Object.values(x.guilds).flatMap(g=>[g.active,g.dormant])].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('aquatic nonnegative');
 return {state:x,exchange,consumed,released,growth,death,maintained};
}
