import {nonnegative,finite} from './numeric.mjs'
export function geographicAreaTransition(id,total,land,gained,lost){
 if(typeof id!=='string'||!id)throw new TypeError('permanent id required')
 for(const v of [total,land,gained,lost])nonnegative(v,'area')
 if(land>total||lost>land||gained>total-land)throw new RangeError('invalid area transition')
 const next=finite(land-lost+gained,'land')
 return {id,total,land:next,water:total-next}
}
// Integer month indices; cadence supplied by caller, not a global scheduler.
export function periodicUpdateDue(previous,current,interval){
 if(![previous,current,interval].every(Number.isSafeInteger)||previous<0||current<previous||interval<1)throw new RangeError('invalid cadence')
 return Math.floor(current/interval)-Math.floor(previous/interval)
}
