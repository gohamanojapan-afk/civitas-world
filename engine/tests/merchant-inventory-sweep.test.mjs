import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runMerchantInventorySweep,merchantSweepConditions} from '../../controller/merchant-inventory-sweep.mjs'
import {merchantHarvestOrder} from '../../controller/prototype-merchant-annual-harvest.mjs'
test('unsold carryover caps replenishment at observed actual sales, but new merchants may explore',()=>{
 const input={grain:90e6,residentStock:90e6,annualNeed:60e6,leased:60e6,capacity:90e6,owned:5e6,capital:10000,reserve:100,workers:10,rate:3400000,unmet:0,harvestQuote:.125,openingQuote:.5,priorQuote:.5,lossRate:.09,scale:100,baseLot:1000000}
 assert.equal(merchantHarvestOrder({...input,observedSales:0}).quantity,0)
 assert.equal(merchantHarvestOrder({...input,observedSales:1e6}).quantity,1e6)
 assert.ok(merchantHarvestOrder({...input,owned:0,observedSales:0}).quantity>0)
 assert.ok(merchantHarvestOrder(input).quantity>0) // historical saved evidence
})
test('matched 20-year merchant sweep conserves quantity, purchasing power and book cost',()=>{
 const rows=runMerchantInventorySweep()
 assert.equal(rows.length,24)
 assert.ok(rows.some(r=>r.purchaseYears.length>0))
 for(const r of rows){
  assert.equal(r.purchaseCost,r.closingCost+r.costOfSales+r.spoilageCost)
  if(r.saleYears.length===0)assert.equal(r.inventoryProfit+r.spoilageCost,0)
 }
 // A known no-demand fixture previously replenished unsold grain in years
 // five and six. It now remains a single exploratory purchase.
 const r=rows.find(r=>r.options.seed===42&&r.options.initialStock===400)
 assert.deepEqual(r.purchaseYears,[4])
 assert.equal(r.saleYears.length,0)
 assert.equal(r.noLocalDemand,r.openingWithStock)
 assert.equal(r.repeatedPurchases,0)
 assert.deepEqual(runMerchantInventorySweep({seeds:[42],conditions:[merchantSweepConditions[4]]})[0],r)
 console.log(JSON.stringify({merchantInventorySweep:rows}))
})
test('actual geography signed-zero climate readings are safe for lossless checkpoints',async()=>{
 const {foodClimateReference}=await import('../../controller/prototype-food-climate.mjs')
 const v=foodClimateReference({climate:{annualTemperatureC:-0,annualPrecipitationMm:-0}})
 assert.deepEqual(v,JSON.parse(JSON.stringify(v)))
 assert.equal(v.temperatureC,0)
})
