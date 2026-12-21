import test from 'node:test'
import assert from 'node:assert/strict'
import {evaluateMerchantInvestment as evaluate} from '../../controller/prototype-merchant-economics.mjs'
const base={quantity:100,payment:100,expectedQuote:2,lossRate:.1,scale:1,baseLot:1,transportCost:20,handlingCost:10,storageCost:10,capitalRate:.1}
test('spoilage and all operating costs reduce expected profit',()=>{
 assert.deepEqual(evaluate(base),{expectedSaleQuantity:90,expectedRevenue:180,operatingCost:40,cashRequired:140,opportunityCost:14,expectedCashProfit:40,expectedEconomicProfit:26,profitable:true})
})
test('positive cash profit can be economically unattractive',()=>{
 const r=evaluate({...base,capitalRate:.4})
 assert.equal(r.expectedCashProfit,40)
 assert.equal(r.expectedEconomicProfit,-16)
 assert.equal(r.profitable,false)
})
test('total spoilage and zero quantity are not profitable',()=>{
 assert.equal(evaluate({...base,lossRate:1}).profitable,false)
 assert.equal(evaluate({...base,quantity:0,payment:0}).profitable,false)
})
test('invalid amounts and mismatched purchase are rejected',()=>{
 for(const patch of [{payment:-1},{quantity:0},{lossRate:1.1},{capitalRate:NaN},{baseLot:0}])assert.throws(()=>evaluate({...base,...patch}),RangeError)
})
