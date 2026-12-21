import {merchantFoodId,merchantClearingId} from './prototype-merchant-stock.mjs'
import {merchantSettlementOperations} from './prototype-merchant-settlement.mjs'

function exchange(ledger,tileId,merchantCapital,residentFood,residentCapital,quantity,payment,buy){
 const stock=merchantFoodId(tileId),clearing=merchantClearingId(tileId)
 if(ledger.snapshot().inTransit.get(clearing)!==0)throw RangeError('empty merchant clearing required')
 return merchantSettlementOperations({fromFood:buy?residentFood:stock,toFood:buy?stock:residentFood,clearing,payer:buy?merchantCapital:residentCapital,payee:buy?residentCapital:merchantCapital,quantity,payment})
}
// Fixed plans and request IDs must be retained for retries.
// Caller supplies authorized accounts and reconciles classified inventory.
export function settleMerchantOpening(ledger,requestId,{tileId,merchantCapital,residentFood,residentCapital,plan}){
 const {spoilage,sale}=plan
 if(sale.quantity>spoilage.remaining)throw RangeError('sale exceeds surviving inventory')
 const operations=[...(spoilage.discarded?[{kind:'discardFood',source:merchantFoodId(tileId),amount:spoilage.discarded}]:[]),...exchange(ledger,tileId,merchantCapital,residentFood,residentCapital,sale.quantity,sale.payment,false)]
 return operations.length?ledger.commit(requestId,operations):{skipped:true}
}
export function settleMerchantHarvest(ledger,requestId,{tileId,merchantCapital,residentFood,residentCapital,plan}){
 const p=plan.procurement
 if(!p.accepted)return {skipped:true}
 const operations=exchange(ledger,tileId,merchantCapital,residentFood,residentCapital,p.quantity,p.payment,true)
 return operations.length?ledger.commit(requestId,operations):{skipped:true}
}
