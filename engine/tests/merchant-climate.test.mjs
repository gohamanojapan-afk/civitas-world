import test from 'node:test'
import assert from 'node:assert/strict'
import {climateOpening,climateFoodLossLots} from '../../controller/prototype-food-climate.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {advanceFoodClassification} from '../../controller/prototype-food-classification.mjs'
const resident=[0,0,10000,0,0,0],merchant=[0,0,4000,1000,0,0]
const climate={temperatureC:20,moisture:.5}
const world={prototypeFoodClimate:{version:1},prototypeEntrepreneurStorage:{storageFactor:.35},tiles:[{id:'A',foodClimate:climate}],prototypeFoodClassification:{version:1,food:[{id:'A',kcal:resident},{id:'merchant-food:A',kcal:merchant}],inTransit:[]}}
const fixture=()=>new ConservationLedger({population:new Map([['A',10]]),food:new Map([['A',10000],['merchant-food:A',5000]]),inTransit:new Map([['merchant-clearing:A',0]]),reserves:new Map(),accounts:new Map(),industrialInventory:new Map()})
const sum=a=>a.reduce((x,y)=>x+y,0)
test('annual climate opening separates owner losses and reconciles actual ledger',()=>{
 const ledger=fixture(),before=ledger.snapshot(),r=climateOpening(world,before)
 assert.deepEqual(r.losses.get('A'),climateFoodLossLots(resident,climate))
 assert.deepEqual(r.merchantLosses.get('A'),climateFoodLossLots(merchant,climate,.35))
 assert.equal(r.ledger.food.get('A'),10000-sum(r.losses.get('A')))
 assert.equal(r.ledger.food.get('merchant-food:A'),5000-sum(r.merchantLosses.get('A')))
 ledger.commit('annual-climate',r.operations)
 assert.deepEqual(ledger.snapshot().food,r.ledger.food)
 const after=ledger.snapshot(),classification=advanceFoodClassification(world,before,r.operations,after)
 assert.equal(sum(classification.food.find(x=>x.id==='merchant-food:A').kcal),after.food.get('merchant-food:A'))
 assert.equal(15000-[...after.food.values()].reduce((a,b)=>a+b,0),r.operations.reduce((a,b)=>a+b.amount,0))
 assert.equal(before.food.get('merchant-food:A'),5000)
})
test('legacy world has no merchant losses',()=>{
 const before=fixture().snapshot()
 before.food.delete('merchant-food:A')
 before.inTransit.delete('merchant-clearing:A')
 const legacy={...world,prototypeFoodClassification:{version:1,food:[{id:'A',kcal:resident}],inTransit:[]}}
 const r=climateOpening(legacy,before)
 assert.equal(r.merchantLosses.size,0)
 assert.equal(r.operations.every(x=>x.source==='A'),true)
})
