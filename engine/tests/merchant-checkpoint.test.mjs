import test from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {initializeMerchantCheckpoint,validateMerchantCheckpoint} from '../../controller/prototype-merchant-checkpoint.mjs'
const fixture=()=>new ConservationLedger({population:new Map([['A',10]]),food:new Map([['A',100]]),inTransit:new Map(),reserves:new Map(),accounts:new Map(),industrialInventory:new Map([['resident',100],['merchant',100]])})
test('initialization adds empty accounts without changing legacy balances or journal',()=>{
 const l=fixture(),ops=[{kind:'recordHarvest',source:'A',amount:10}]
 l.commit('harvest',ops)
 const before=l.checkpoint(),after=initializeMerchantCheckpoint(before,['A'])
 assert.deepEqual(after.journal,before.journal)
 assert.equal(after.state.food.get('A'),110)
 assert.equal(after.state.food.get('merchant-food:A'),0)
 assert.equal(after.state.inTransit.get('merchant-clearing:A'),0)
 assert.equal(before.state.food.has('merchant-food:A'),false)
 assert.equal(ConservationLedger.restore(after).commit('harvest',ops).duplicate,true)
})
test('reinitialization preserves previously purchased inventory',()=>{
 const l=ConservationLedger.restore(initializeMerchantCheckpoint(fixture().checkpoint(),['A']))
 l.commit('buy',[{kind:'dispatchFood',from:'A',to:'merchant-clearing:A',amount:30},{kind:'deliverFood',from:'merchant-clearing:A',to:'merchant-food:A',amount:30},{kind:'moveIndustrialStock',from:'merchant',to:'resident',amount:20}])
 const before=l.checkpoint(),after=initializeMerchantCheckpoint(before,['A'])
 assert.deepEqual(after,before)
 assert.equal(validateMerchantCheckpoint(after,['A']).food.get('merchant-food:A'),30)
})
test('validation rejects missing merchant accounts and nonempty clearing',()=>{
 assert.throws(()=>validateMerchantCheckpoint(fixture().checkpoint(),['A']),RangeError)
 const l=ConservationLedger.restore(initializeMerchantCheckpoint(fixture().checkpoint(),['A']))
 l.commit('pending',[{kind:'dispatchFood',from:'A',to:'merchant-clearing:A',amount:1}])
 assert.throws(()=>validateMerchantCheckpoint(l.checkpoint(),['A']),RangeError)
})
