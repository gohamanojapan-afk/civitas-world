import {count,nonnegative} from './numeric.mjs'
export function allocateChain({workers,hoursPerWorker,allocations,specialists}){
 count(workers,'workers');count(hoursPerWorker,'hours per worker')
 const keys=['hunt','process','craft','transport'];let total=0,people=0
 for(const k of keys){count(allocations[k],'hours');total+=allocations[k];if(specialists){count(specialists[k],'specialists');people+=specialists[k];if(allocations[k]>specialists[k]*hoursPerWorker)throw Error('specialist labor exceeded')}}
 if(total>workers*hoursPerWorker||people>workers)throw Error('shared labor exceeded')
 return {total,remaining:workers*hoursPerWorker-total}
}
export function chainValue({deliveredKcal,rationKcal,usedHours,woodUsed,opportunityKcalPerHour=100,woodKcalPerKg=100}){
 for(const v of [deliveredKcal,rationKcal,usedHours,woodUsed,opportunityKcalPerHour,woodKcalPerKg])nonnegative(v,'value')
 return deliveredKcal-rationKcal-usedHours*opportunityKcalPerHour-woodUsed*woodKcalPerKg
}
