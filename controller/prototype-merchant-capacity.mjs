// Pure allocation: existing commitments are honored before new business.
// All quantities are integer kcal; returns no ledger mutations.
import {count} from '../engine/src/models/numeric.mjs'
export function allocateMerchantCapacity({capacity,owned,leased,leaseDemand,purchaseDemand,leaseReturn,purchaseReturn}){
 for(const [k,v] of Object.entries({capacity,owned,leased,leaseDemand,purchaseDemand}))count(v,k)
 if(owned+leased>capacity)throw RangeError('existing warehouse commitments exceed capacity')
 for(const v of [leaseReturn,purchaseReturn])if(!Number.isFinite(v))throw RangeError('invalid expected return')
 let free=capacity-owned-leased,newLease=0,newPurchase=0
 // Comparable expected net return per kcal over the same storage period.
 // Ties favor resident leases, avoiding speculative displacement.
 for(const kind of purchaseReturn>leaseReturn?['purchase','lease']:['lease','purchase']){
  if(kind==='lease'&&leaseReturn>0){newLease=Math.min(free,leaseDemand);free-=newLease}
  if(kind==='purchase'&&purchaseReturn>0){newPurchase=Math.min(free,purchaseDemand);free-=newPurchase}
 }
 return {newLease,newPurchase,leasedAfter:leased+newLease,ownedAfter:owned+newPurchase,free}
}
