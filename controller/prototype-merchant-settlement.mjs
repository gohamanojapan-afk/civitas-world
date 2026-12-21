// Experimental adapter; caller must register distinct food ownership accounts
// and an empty clearing account, and reconcile physical location separately.
import {count} from '../engine/src/models/numeric.mjs'
export function merchantSettlementOperations({fromFood,toFood,clearing,payer,payee,quantity,payment}){
 for(const id of [fromFood,toFood,clearing,payer,payee])if(typeof id!=='string'||!id)throw TypeError('settlement account')
 if(fromFood===toFood||payer===payee)throw RangeError('distinct counterparties required')
 count(quantity,'quantity');count(payment,'payment')
 if(!quantity&&!payment)return []
 if(!quantity||!payment)throw RangeError('positive exchange required')
 return [
  {kind:'dispatchFood',from:fromFood,to:clearing,amount:quantity},
  {kind:'deliverFood',from:clearing,to:toFood,amount:quantity},
  {kind:'moveIndustrialStock',from:payer,to:payee,amount:payment}
 ]
}
export function settleMerchantExchange(ledger,requestId,exchange){
 const operations=merchantSettlementOperations(exchange)
 if(!operations.length)return {skipped:true}
 const state=ledger.snapshot()
 if(state.inTransit.get(exchange.clearing)!==0)throw RangeError('empty clearing account required')
 return ledger.commit(requestId,operations)
}
