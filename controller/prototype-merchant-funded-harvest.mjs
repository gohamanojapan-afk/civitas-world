import {merchantFoodId,merchantClearingId} from './prototype-merchant-stock.mjs'
import {merchantSettlementOperations} from './prototype-merchant-settlement.mjs'
import {planMerchantExpenses} from './prototype-merchant-expenses.mjs'

// Caller owns the shared regional labor budget. Publish laborRemaining only
// after successful nonduplicate commit; retain the fixed plan for retries.
export function planFundedMerchantHarvest({tileId,merchantCapital,residentFood,residentCapital,procurement,capital,reserve,availableLabor,requiredLabor,expenses}){
 if(!procurement.accepted)return {accepted:false,operations:[],laborUsed:0,laborRemaining:availableLabor}
 const {quantity,payment}=procurement
 if(!Number.isSafeInteger(payment)||payment<=0||!Number.isSafeInteger(capital)||capital<payment)return {accepted:false,operations:[],laborUsed:0,laborRemaining:availableLabor}
 const costs=planMerchantExpenses({payer:merchantCapital,capital:capital-payment,reserve,availableLabor,requiredLabor,expenses})
 if(!costs.accepted)return {accepted:false,operations:[],laborUsed:0,laborRemaining:availableLabor}
 const operations=merchantSettlementOperations({fromFood:residentFood,toFood:merchantFoodId(tileId),clearing:merchantClearingId(tileId),payer:merchantCapital,payee:residentCapital,quantity,payment})
 return {accepted:true,clearing:merchantClearingId(tileId),merchantCapital,minimumCapital:payment+costs.total+reserve,operations:[...operations,...costs.operations],laborUsed:costs.laborUsed,laborRemaining:costs.laborRemaining,capitalAfter:costs.capitalAfter}
}
export function commitFundedMerchantHarvest(ledger,requestId,plan){
 if(!plan.accepted)return {skipped:true,laborUsed:0}
 // Check replay before current balance validation: a successful transaction
 // may have reduced the balance below its original funding requirement.
 const checkpoint=ledger.checkpoint()
 if(checkpoint.journal.some(([id])=>id===requestId)){
  const result=ledger.commit(requestId,plan.operations)
  return {...result,laborUsed:0}
 }
 if(checkpoint.state.inTransit.get(plan.clearing)!==0)throw RangeError('clearing not empty')
 if((checkpoint.state.industrialInventory.get(plan.merchantCapital)??-1)<plan.minimumCapital)throw RangeError('funding changed')
 const result=ledger.commit(requestId,plan.operations)
 return {...result,laborUsed:plan.laborUsed,laborRemaining:plan.laborRemaining}
}
