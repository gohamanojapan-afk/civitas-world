import test from 'node:test'
import assert from 'node:assert/strict'
import {planMerchantExpenses as plan} from '../../controller/prototype-merchant-expenses.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
const base={payer:'merchant',capital:10000,reserve:2000,availableLabor:10,requiredLabor:6,expenses:[{recipient:'transport',amount:1000},{recipient:'workers',amount:800},{recipient:'maintenance',amount:200}]}
test('expenses transfer existing assets and reserve labor',()=>{
 const r=plan(base)
 assert.equal(r.accepted,true)
 assert.equal(r.capitalAfter,8000)
 assert.equal(r.laborRemaining,4)
 const ledger=new ConservationLedger({population:new Map(),food:new Map(),inTransit:new Map(),reserves:new Map(),accounts:new Map(),industrialInventory:new Map([['merchant',10000],['transport',0],['workers',0],['maintenance',0]])})
 ledger.commit('expenses',r.operations)
 assert.deepEqual([...ledger.snapshot().industrialInventory.values()],[8000,1000,800,200])
})
test('labor shortage or insufficient free capital rejects entire plan',()=>{
 for(const patch of [{availableLabor:5},{capital:3999}]){
  const r=plan({...base,...patch})
  assert.equal(r.accepted,false)
  assert.equal(r.laborUsed,0)
  assert.deepEqual(r.operations,[])
  assert.equal(r.capitalAfter,patch.capital??base.capital)
 }
})
test('invalid amounts and self payments rejected',()=>{
 assert.throws(()=>plan({...base,requiredLabor:-1}),RangeError)
 assert.throws(()=>plan({...base,expenses:[{recipient:'merchant',amount:1}]}),RangeError)
 assert.throws(()=>plan({...base,expenses:[{recipient:'workers',amount:-1}]}),RangeError)
})
