import test from 'node:test'
import assert from 'node:assert/strict'
import {allocateMerchantCapacity} from '../../controller/prototype-merchant-capacity.mjs'

const base={capacity:100,owned:20,leased:30,leaseDemand:40,purchaseDemand:40,leaseReturn:2,purchaseReturn:3}
test('higher return purchases use free capacity without displacing existing leases',()=>{
 assert.deepEqual(allocateMerchantCapacity(base),{newLease:10,newPurchase:40,leasedAfter:40,ownedAfter:60,free:0})
})
test('equal returns prioritize resident leases',()=>{
 assert.deepEqual(allocateMerchantCapacity({...base,purchaseReturn:2}),{newLease:40,newPurchase:10,leasedAfter:70,ownedAfter:30,free:0})
})
test('unprofitable new commitments leave capacity unused',()=>{
 assert.deepEqual(allocateMerchantCapacity({...base,leaseReturn:0,purchaseReturn:-1}),{newLease:0,newPurchase:0,leasedAfter:30,ownedAfter:20,free:50})
})
test('invalid existing commitments and nonfinite returns are rejected',()=>{
 assert.throws(()=>allocateMerchantCapacity({...base,owned:80}),RangeError)
 assert.throws(()=>allocateMerchantCapacity({...base,purchaseReturn:Infinity}),RangeError)
})
