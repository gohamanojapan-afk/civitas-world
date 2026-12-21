import test from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {planFundedMerchantHarvest as plan,commitFundedMerchantHarvest as commit} from '../../controller/prototype-merchant-funded-harvest.mjs'
const fixture=()=>new ConservationLedger({population:new Map(),food:new Map([['A',100],['merchant-food:A',0]]),inTransit:new Map([['merchant-clearing:A',0]]),reserves:new Map(),accounts:new Map(),industrialInventory:new Map([['merchant',100],['resident',0],['worker',0]])})
const base={tileId:'A',merchantCapital:'merchant',residentFood:'A',residentCapital:'resident',procurement:{accepted:true,quantity:30,payment:60},capital:100,reserve:20,availableLabor:5,requiredLabor:3,expenses:[{recipient:'worker',amount:20}]}
test('purchase and wages settle together while preserving reserve',()=>{
 const l=fixture(),p=plan(base),r=commit(l,'harvest',p),s=l.snapshot()
 assert.equal(r.laborUsed,3)
 assert.equal(r.laborRemaining,2)
 assert.equal(s.food.get('merchant-food:A'),30)
 assert.equal(s.food.get('A'),70)
 assert.deepEqual([...s.industrialInventory.values()],[20,60,20])
})
test('insufficient labor or capital rejects before settlement',()=>{
 for(const patch of [{availableLabor:2},{capital:99}]){
  const l=fixture(),before=l.snapshot()
  assert.equal(commit(l,'harvest',plan({...base,...patch})).skipped,true)
  assert.deepEqual(l.snapshot(),before)
 }
})
test('unknown expense recipient rolls back purchase',()=>{
 const l=fixture(),before=l.snapshot()
 assert.throws(()=>commit(l,'harvest',plan({...base,expenses:[{recipient:'unknown',amount:20}]})))
 assert.deepEqual(l.snapshot(),before)
})
test('replay does not debit capital or labor twice',()=>{
 const l=fixture(),p=plan(base)
 commit(l,'harvest',p)
 const before=l.snapshot(),r=commit(l,'harvest',p)
 assert.equal(r.duplicate,true)
 assert.equal(r.laborUsed,0)
 assert.deepEqual(l.snapshot(),before)
})
test('stale capital plan cannot spend protected reserve',()=>{
 const l=fixture(),p=plan(base)
 l.commit('other',[{kind:'moveIndustrialStock',from:'merchant',to:'resident',amount:1}])
 const before=l.snapshot()
 assert.throws(()=>commit(l,'harvest',p),RangeError)
 assert.deepEqual(l.snapshot(),before)
})
