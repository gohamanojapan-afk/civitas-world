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
// Validate the exact account namespace, even for legacy saves. Only the
// registered merchant accounts may be excluded from the geographic tile set.
export function validateMerchantAccounts(state,tileIds,policy='owned'){
 if(!['legacy','owned'].includes(policy))throw RangeError('merchant inventory policy')
 const stocks=new Set(policy==='owned'?tileIds.map(merchantFoodId):[])
 const clearing=new Set(policy==='owned'?tileIds.map(merchantClearingId):[])
 for(const id of state.food.keys())if(id.startsWith('merchant-food:')&&!stocks.has(id))throw RangeError('unregistered merchant stock')
 for(const id of state.inTransit.keys())if(id.startsWith('merchant-clearing:')&&!clearing.has(id))throw RangeError('unregistered merchant clearing')
 for(const id of stocks)if(!state.food.has(id))throw RangeError('missing merchant stock or unsettled clearing')
 for(const id of clearing)if(state.inTransit.get(id)!==0)throw RangeError('missing merchant stock or unsettled clearing')
 return stocks
}
export function validateMerchantCheckpoint(checkpoint,tileIds){
 const state=ConservationLedger.restore(checkpoint).snapshot()
 validateMerchantAccounts(state,tileIds)
 return state
}
