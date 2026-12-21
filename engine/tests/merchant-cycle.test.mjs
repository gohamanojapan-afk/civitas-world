import test from 'node:test'
import assert from 'node:assert/strict'
import {planMerchantOpening,planMerchantHarvest} from '../../controller/prototype-merchant-cycle.mjs'
const opening={tileId:'A',stock:100,lossRate:.1,demand:100,buyerCash:120,handling:100,quote:2,scale:1,baseLot:1}
const harvest={surplus:100,capital:100,reserve:20,capacity:100,occupied:30,handling:100,quote:1,lossRate:0,scale:1,baseLot:1,forecast:{stockCoverage:0,seasonalPremium:.5}}
test('opening spoilage precedes cash constrained sale',()=>{
 const r=planMerchantOpening(opening)
 assert.equal(r.spoilage.discarded,10)
 assert.equal(r.sale.quantity,60)
 assert.equal(r.sale.payment,120)
 assert.equal(r.projectedRemaining,30)
})
test('harvest uses supplied actual balances and remaining capacity',()=>{
 const r=planMerchantHarvest(harvest)
 assert.equal(r.procurement.accepted,true)
 assert.equal(r.procurement.quantity,70)
 assert.equal(r.procurement.occupiedAfter,100)
})
test('unrealized opening sale cannot finance harvest automatically',()=>{
 const r=planMerchantHarvest({...harvest,capital:20})
 assert.equal(r.procurement.accepted,false)
 assert.equal(r.procurement.quantity,0)
})
test('neutral price expectations do not justify speculative storage',()=>{
 assert.equal(planMerchantHarvest({...harvest,forecast:{}}).procurement.accepted,false)
})
