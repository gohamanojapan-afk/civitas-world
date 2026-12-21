import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {registerMerchantStock,merchantFoodId,merchantClearingId} from './prototype-merchant-stock.mjs'

// Explicit opt-in initialization; existing journal and physical stocks survive.
// Do not call on legacy worlds unless the new inventory policy is selected.
export function initializeMerchantCheckpoint(checkpoint,tileIds){
 const ledger=ConservationLedger.restore(checkpoint)
 const verified=ledger.checkpoint()
 const state=registerMerchantStock(verified.state,tileIds)
 return ConservationLedger.restore({...verified,state}).checkpoint()
}
export function validateMerchantCheckpoint(checkpoint,tileIds){
 const state=ConservationLedger.restore(checkpoint).snapshot()
 for(const id of tileIds){
  if(!state.food.has(merchantFoodId(id))||state.inTransit.get(merchantClearingId(id))!==0)throw RangeError('missing merchant stock or unsettled clearing')
 }
 return state
}
