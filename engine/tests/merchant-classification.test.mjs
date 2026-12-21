import test from 'node:test'
import assert from 'node:assert/strict'
import {reconcileMerchantGrain as reconcile,transferMerchantGrain as transfer} from '../../controller/prototype-merchant-classification.mjs'
const base={residentLots:[10,20,400,200,30,40],residentStock:700,merchantStock:400,leasedGrain:300,capacity:1000}
test('leased grain is not counted twice in physical food',()=>{
 const r=reconcile(base)
 assert.equal(r.physicalFood,1100)
 assert.equal(r.residentGrain,600)
 assert.equal(r.unleasedResidentGrain,300)
 assert.equal(r.freeCapacity,300)
})
test('ownership transfer conserves physical food and unrelated classes',()=>{
 const r=transfer({...base,classIndex:2,quantity:100,direction:'purchase'})
 assert.deepEqual(r.residentLots,[10,20,300,200,30,40])
 assert.equal(r.merchantStock,500)
 assert.equal(reconcile({...base,...r,residentStock:600}).physicalFood,1100)
 assert.deepEqual(transfer({...r,classIndex:2,quantity:100,direction:'sale'}),{residentLots:base.residentLots,merchantStock:400})
})
test('invalid capacity, classification totals and leases rejected',()=>{
 for(const patch of [{capacity:699},{residentStock:701},{leasedGrain:601}])assert.throws(()=>reconcile({...base,...patch}),RangeError)
})
test('non-grain classes and insufficient stocks rejected',()=>{
 for(const patch of [{classIndex:1},{quantity:401},{direction:'sale',quantity:401}])assert.throws(()=>transfer({...base,classIndex:2,quantity:100,direction:'purchase',...patch}),RangeError)
})
