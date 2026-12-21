import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {settleMerchantExchange} from '../../controller/prototype-merchant-settlement.mjs'
const make=()=>new ConservationLedger({population:new Map(),food:new Map([['resident:A',100],['merchant:A',0]]),inTransit:new Map([['clearing:A',0]]),reserves:new Map(),accounts:new Map(),industrialInventory:new Map([['resident:A',0],['merchant:A',80]])})
const exchange={fromFood:'resident:A',toFood:'merchant:A',clearing:'clearing:A',payer:'merchant:A',payee:'resident:A',quantity:50,payment:40}
test('grain and payment settle atomically and survive checkpoint restore',()=>{
 const ledger=make()
 settleMerchantExchange(ledger,'purchase:1',exchange)
 const restored=ConservationLedger.restore(ledger.checkpoint())
 const s=restored.snapshot()
 assert.deepEqual([...s.food],[['resident:A',50],['merchant:A',50]])
 assert.deepEqual([...s.industrialInventory],[['resident:A',40],['merchant:A',40]])
 assert.equal(s.inTransit.get('clearing:A'),0)
 assert.equal(settleMerchantExchange(restored,'purchase:1',exchange).duplicate,true)
 assert.deepEqual(restored.snapshot(),s)
})
test('insufficient money or grain rolls back the entire exchange',()=>{
 for(const change of [{payment:81},{quantity:101}]){
  const ledger=make(),before=ledger.snapshot()
  assert.throws(()=>settleMerchantExchange(ledger,'failed',{...exchange,...change}))
  assert.deepEqual(ledger.snapshot(),before)
 }
})
test('merchant resells owned grain without creating food or purchasing power',()=>{
 const ledger=make()
 settleMerchantExchange(ledger,'purchase:1',exchange)
 settleMerchantExchange(ledger,'sale:2',{...exchange,fromFood:'merchant:A',toFood:'resident:A',payer:'resident:A',payee:'merchant:A',quantity:20,payment:30})
 const s=ledger.snapshot()
 assert.equal(s.food.get('merchant:A'),30)
 assert.equal(s.industrialInventory.get('merchant:A'),70)
 assert.equal([...s.food.values()].reduce((a,b)=>a+b,0),100)
 assert.equal([...s.industrialInventory.values()].reduce((a,b)=>a+b,0),80)
})
