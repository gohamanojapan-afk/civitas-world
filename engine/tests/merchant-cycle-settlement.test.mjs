import test from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {settleMerchantOpening,settleMerchantHarvest} from '../../controller/prototype-merchant-cycle-settlement.mjs'
const fixture=()=>new ConservationLedger({population:new Map(),food:new Map([['A',100],['merchant-food:A',50]]),inTransit:new Map([['merchant-clearing:A',0]]),reserves:new Map(),accounts:new Map(),industrialInventory:new Map([['resident',100],['merchant',100]])})
const args={tileId:'A',merchantCapital:'merchant',residentFood:'A',residentCapital:'resident'}
const opening={...args,plan:{spoilage:{discarded:5,remaining:45},sale:{quantity:20,payment:40}}}
const harvest={...args,plan:{procurement:{accepted:true,quantity:30,payment:60}}}
test('opening and harvest preserve goods and account for spoilage',()=>{
 const l=fixture()
 settleMerchantOpening(l,'opening',opening)
 settleMerchantHarvest(l,'harvest',harvest)
 const s=l.snapshot()
 assert.equal(s.food.get('A'),90)
 assert.equal(s.food.get('merchant-food:A'),55)
 assert.equal(s.industrialInventory.get('merchant'),80)
 assert.equal(s.industrialInventory.get('resident'),120)
 assert.equal(s.inTransit.get('merchant-clearing:A'),0)
})
test('failed sale rolls back spoilage and transfer together',()=>{
 const l=fixture(),before=l.snapshot()
 assert.throws(()=>settleMerchantOpening(l,'opening',{...opening,plan:{...opening.plan,sale:{quantity:20,payment:101}}}))
 assert.deepEqual(l.snapshot(),before)
})
test('fixed request replay after restore does not repeat settlement',()=>{
 const l=fixture()
 settleMerchantOpening(l,'opening',opening)
 const restored=ConservationLedger.restore(l.checkpoint())
 assert.equal(settleMerchantOpening(restored,'opening',opening).duplicate,true)
 assert.deepEqual(restored.snapshot(),l.snapshot())
})
test('rejected harvest leaves ledger unchanged',()=>{
 const l=fixture(),before=l.snapshot()
 assert.equal(settleMerchantHarvest(l,'harvest',{...args,plan:{procurement:{accepted:false}}}).skipped,true)
 assert.deepEqual(l.snapshot(),before)
})
