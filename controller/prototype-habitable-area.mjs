// Provisional scenario model, not a measured geographic dataset.
// Natural and developed areas are disjoint; development never creates land.
// TODO: calibrate from sub-tile terrain, groundwater, springs, floodplains,
// seasonal water, soils, historical land use and climate scenarios.
// TODO: connect funded construction, maintenance, water budgets, settlement
// occupancy and annual climate transitions to the scenario ledger.
function nonnegative(x,name){if(!Number.isFinite(x)||x<0)throw new RangeError(name);return x}
function fraction(x,name){nonnegative(x,name);if(x>1)throw new RangeError(name);return x}
export function initializeHabitableArea({landKm2,naturalFraction=.001,developedKm2=0}){
 nonnegative(landKm2,'land');fraction(naturalFraction,'natural fraction');nonnegative(developedKm2,'development')
 if(developedKm2>landKm2)throw new RangeError('development exceeds land')
 const naturalKm2=Math.min(landKm2*naturalFraction,landKm2-developedKm2)
 return {version:1,landKm2,naturalFraction,developedKm2,naturalKm2,habitableKm2:naturalKm2+developedKm2}
}
export function advanceHabitableArea(previous,{naturalFraction=previous.naturalFraction,completedDevelopmentKm2=0,lostDevelopmentKm2=0}={}){
 const verified=initializeHabitableArea(previous)
 if(previous.version!==1||previous.naturalKm2!==verified.naturalKm2||previous.habitableKm2!==verified.habitableKm2)throw new RangeError('invalid habitable area state')
 nonnegative(completedDevelopmentKm2,'completed development');nonnegative(lostDevelopmentKm2,'lost development')
 if(lostDevelopmentKm2>previous.developedKm2)throw new RangeError('development loss exceeds stock')
 const developedKm2=previous.developedKm2-lostDevelopmentKm2+completedDevelopmentKm2
 return initializeHabitableArea({landKm2:previous.landKm2,naturalFraction,developedKm2})
}
