import test from 'node:test'
import assert from 'node:assert/strict'
import {planBudgetedMerchantProcurement as plan} from '../../controller/prototype-merchant-budget.mjs'
const base={surplus:1000,capital:10000,reserve:2000,capacity:1000,occupied:0,handling:1000,quote:10,expectedQuote:20,lossRate:0,scale:1,baseLot:1,transportCost:1000,handlingCost:300,storageCost:200}
test('operating costs and reserve constrain purchase quantity',()=>{
 const r=plan(base)
 assert.equal(r.accepted,true)
 assert.equal(r.quantity,650)
 assert.equal(r.payment,6500)
 assert.equal(r.capitalAfter,3500)
 assert.equal(r.operatingReserve,1500)
 assert.equal(r.availableAfter,0)
})
test('insufficient funds reject without consuming inventory or capital',()=>{
 const r=plan({...base,capital:3000})
 assert.equal(r.accepted,false)
 assert.equal(r.quantity,0)
 assert.equal(r.capitalAfter,3000)
 assert.equal(r.occupiedAfter,0)
})
test('positive price spread alone does not justify purchase',()=>{
 const r=plan({...base,expectedQuote:11})
 assert.equal(r.accepted,false)
 assert.equal(r.payment,0)
 assert.equal(r.capitalAfter,10000)
})
test('existing occupancy and handling remain hard constraints',()=>{
 const r=plan({...base,occupied:800,handling:180})
 assert.equal(r.accepted,true)
 assert.equal(r.quantity,180)
 assert.equal(r.occupiedAfter,980)
})
test('invalid reserves and expenses are rejected',()=>{
 assert.throws(()=>plan({...base,reserve:-1}),RangeError)
 assert.throws(()=>plan({...base,transportCost:-1}),RangeError)
})
