import {count} from './numeric.mjs'
// Same person-day pool for all sectors in a period, net of existing duties.
export function spareWorkerDays({workers,daysPerWorker,committedDays}){
 for(const [k,v] of Object.entries({workers,daysPerWorker,committedDays}))count(v,k)
 const total=count(workers*daysPerWorker,'total worker days')
 if(committedDays>total)throw RangeError('existing work exceeds worker days')
 return total-committedDays
}
export function feasibleWorkLots({remainingDays,daysPerLot,wantedLots}){
 for(const [k,v] of Object.entries({remainingDays,daysPerLot,wantedLots}))count(v,k)
 if(!daysPerLot)throw RangeError('positive days per lot required')
 return Math.min(wantedLots,Math.floor(remainingDays/daysPerLot))
}
