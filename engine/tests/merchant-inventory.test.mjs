import {test} from 'node:test'
import assert from 'node:assert/strict'
import {planMerchantProcurement,planMerchantSale} from '../../controller/prototype-merchant-inventory.mjs'
const buy={surplus:100,capital:100,reserve:20,capacity:100,occupied:10,handling:100,quote:1,expectedQuote:2,lossRate:.1,scale:1,baseLot:1}
test('procurement preserves working capital and respects physical constraints',()=>{
 assert.deepEqual(planMerchantProcurement(buy),{quantity:80,payment:80,capitalAfter:20,occupiedAfter:90})
 for(const change of [{surplus:7},{capacity:17},{handling:7},{capital:27}])assert.equal(planMerchantProcurement({...buy,...change}).quantity,7)
})
test('no procurement without expected margin or free capacity',()=>{
 for(const change of [{expectedQuote:1},{lossRate:.5},{capital:20},{occupied:100},{surplus:0},{handling:0}])assert.equal(planMerchantProcurement({...buy,...change}).quantity,0)
})
const sale={inventory:100,demand:100,buyerCash:80,handling:100,quote:2,scale:1,baseLot:1}
test('sales respect buyer purchasing power and physical inventory',()=>{
 assert.deepEqual(planMerchantSale(sale),{quantity:40,payment:80,inventoryAfter:60,buyerCashAfter:0})
 for(const change of [{inventory:7},{demand:7},{handling:7},{buyerCash:14}])assert.equal(planMerchantSale({...sale,...change}).quantity,7)
})
test('invalid inputs fail rather than create stock or money',()=>{
 assert.throws(()=>planMerchantProcurement({...buy,occupied:101}))
 assert.throws(()=>planMerchantProcurement({...buy,lossRate:1.1}))
 assert.throws(()=>planMerchantSale({...sale,quote:0}))
 assert.throws(()=>planMerchantSale({...sale,inventory:-1}))
})
