import {count,nonnegative,fraction} from './numeric.mjs'
import {spareWorkerDays} from './worker-day-budget.mjs'
// Provisional aggregate human requirements; no age structure or climate adjustment yet.
export const humanDefaults=Object.freeze({kcalPerPersonDay:2200,litersPerPersonDay:3,workerFraction:.6,workHoursPerDay:6,daysPerQuarter:90})
export function humanQuarterBudget(population,parameters=humanDefaults){
 count(population,'population')
 const {kcalPerPersonDay,litersPerPersonDay,workerFraction,workHoursPerDay,daysPerQuarter}=parameters
 nonnegative(kcalPerPersonDay,'food');nonnegative(litersPerPersonDay,'water');fraction(workerFraction,'worker fraction');count(workHoursPerDay,'work hours');count(daysPerQuarter,'days')
 if(!kcalPerPersonDay||!litersPerPersonDay||!daysPerQuarter||workHoursPerDay>24)throw RangeError('invalid human requirements')
 const workers=Math.floor(population*workerFraction),personDays=count(population*daysPerQuarter,'person days')
 const workerDays=spareWorkerDays({workers,daysPerWorker:daysPerQuarter,committedDays:0})
 return {population,workers,personDays,foodKcal:nonnegative(personDays*kcalPerPersonDay,'food demand'),waterLiters:nonnegative(personDays*litersPerPersonDay,'water demand'),workerHours:count(workerDays*workHoursPerDay,'worker hours')}
}
export function allocateHumanHours(budget,requests){
 let remaining=count(budget.workerHours,'worker hours');const allocations=[],seen=new Set()
 for(const {id,hours} of requests){
  if(typeof id!=='string'||!id||seen.has(id))throw Error('invalid or duplicate work id')
  seen.add(id);count(hours,'requested hours')
  const allocated=Math.min(remaining,hours);remaining-=allocated;allocations.push({id,requested:hours,allocated,unfilled:hours-allocated})
 }
 return {allocations,remaining}
}
