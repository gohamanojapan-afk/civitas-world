import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {createFoodLotTracker} from './prototype-food-classification.mjs'

// Prepare on a private ledger and classification tracker. Caller publishes
// both returned values together, only after all validation succeeds.
export function prepareClassifiedMerchantSettlement(world,checkpoint,requestId,operations){
 const ledger=ConservationLedger.restore(checkpoint)
 const before=ledger.snapshot()
 const tracker=createFoodLotTracker(world,before)
 const typed=[]
 for(const op of operations){
  let next=op
  if(['dispatchFood','deliverFood','discardFood'].includes(op.kind)){
   const pool=op.kind==='deliverFood'?'inTransit':'food'
   const id=op.kind==='discardFood'?op.source:op.from
   const available=tracker.lots(pool,id)
   const lots=Array(6).fill(0)
   let left=op.amount
   for(const i of [2,3]){lots[i]=Math.min(left,available[i]);left-=lots[i]}
   if(left!==0)throw RangeError('insufficient classified grain')
   next={...op,foodLots:lots}
  }
  tracker.applyOperations([next])
  typed.push(next)
 }
 const result=ledger.commit(requestId,typed)
 if(result.duplicate)throw RangeError('classified settlement already committed; retain original state')
 const classification=tracker.snapshot(ledger.snapshot())
 return {ledgerCheckpoint:ledger.checkpoint(),classification,operations:typed}
}
