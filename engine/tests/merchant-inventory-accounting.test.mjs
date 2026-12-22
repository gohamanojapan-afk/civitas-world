import test from 'node:test'
import assert from 'node:assert/strict'
import {merchantInventoryAccounting,reconstructMerchantBooks} from '../../controller/prototype-merchant-inventory-accounting.mjs'
const base={openingQuantity:100,openingCost:101,spoilageQuantity:10,soldQuantity:30,saleRevenue:60,purchasedQuantity:40,purchaseCost:80}
test('weighted average splits physical loss and COGS before adding new purchase cost',()=>{
 const a=merchantInventoryAccounting(base)
 assert.equal(a.spoilageCost,10)
 assert.equal(a.costOfSales,30)
 assert.equal(a.grossProfit,30)
 assert.equal(a.inventoryProfit,20)
 assert.equal(a.closingQuantity,100)
 assert.equal(a.closingCost,141)
 const b=merchantInventoryAccounting({...base,openingQuantity:a.closingQuantity,openingCost:a.closingCost,spoilageQuantity:0,soldQuantity:100,purchasedQuantity:0,purchaseCost:0})
 assert.equal(b.costOfSales,141)
 assert.equal(b.inventoryProfit,-81)
 assert.equal(b.closingCost,0)
})
test('exact integer allocation near safe integer maximum avoids floating overflow',()=>{
 const maximum=Number.MAX_SAFE_INTEGER
 const a=merchantInventoryAccounting({openingQuantity:maximum,openingCost:maximum,spoilageQuantity:1,soldQuantity:maximum-1,saleRevenue:1,purchasedQuantity:0,purchaseCost:0})
 assert.equal(a.spoilageCost,1);assert.equal(a.costOfSales,maximum-1);assert.equal(a.closingCost,0)
})
test('unknown opening cost never becomes fabricated realized profit; full liquidation restores known basis',()=>{
 const a=merchantInventoryAccounting({...base,openingCost:null,soldQuantity:90})
 assert.equal(a.spoilageCost,null)
 assert.equal(a.costOfSales,null)
 assert.equal(a.inventoryProfit,null)
 assert.equal(a.closingCost,80)
})
test('invalid money or quantity flows cannot be booked',()=>{
 for(const changes of [{soldQuantity:91},{purchaseCost:0},{saleRevenue:0},{openingCost:-1},{openingQuantity:0}]){
  assert.throws(()=>merchantInventoryAccounting({...base,...changes}),RangeError)
 }
})
test('journal replay rejects forged or nonlocal settlement counterparties',()=>{
 const ops=[['dispatchFood','A','merchant-clearing:A',50],['deliverFood','merchant-clearing:A','merchant-food:A',50],['moveIndustrialStock','entrepreneur-capital:A','goods:B',20]]
 const checkpoint={state:{food:new Map([['merchant-food:A',50]])},journal:[['tile-agriculture:0',JSON.stringify(ops)]]}
 assert.throws(()=>reconstructMerchantBooks(checkpoint,['A'],1),/settlement journal/)
 ops[2][2]='goods:A';checkpoint.journal[0][1]=JSON.stringify(ops)
 assert.equal(reconstructMerchantBooks(checkpoint,['A'],1).get('A').closingCost,20)
})
