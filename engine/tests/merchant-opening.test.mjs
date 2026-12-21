import test from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {prepareMerchantRegionalOpening} from '../../controller/prototype-merchant-opening.mjs'
import {validateFoodClassification} from '../../controller/prototype-food-classification.mjs'
const world={year:1,tiles:[{id:'A',foodClimate:{temperatureC:20,moisture:.5}}],prototypeEntrepreneurStorage:{storageFactor:.35},prototypeFoodClassification:{version:1,food:[{id:'A',kcal:[10,0,0,0,0,0]},{id:'merchant-food:A',kcal:[0,0,100,0,0,0]}],inTransit:[]}}
const fixture=()=>new ConservationLedger({population:new Map(),food:new Map([['A',10],['merchant-food:A',100]]),inTransit:new Map([['merchant-clearing:A',0]]),reserves:new Map(),accounts:new Map(),industrialInventory:new Map([['goods:A',100],['entrepreneur-capital:A',0]])}).checkpoint()
const args={tileId:'A',demand:40,handling:40,quote:2,scale:1,baseLot:1,buyerReserve:20}
test('opening sale uses actual cash, retains reserve and preserves grain class',()=>{
 const before=fixture(),r=prepareMerchantRegionalOpening(world,before,args),s=r.ledgerCheckpoint.state
 assert.equal(r.plan.sale.quantity,40)
 assert.equal(s.food.get('A'),50)
 assert.equal(s.food.get('merchant-food:A'),100-r.plan.spoilage.discarded-40)
 assert.equal(s.industrialInventory.get('goods:A'),20)
 assert.equal(s.industrialInventory.get('entrepreneur-capital:A'),80)
 assert.equal(before.state.food.get('A'),10)
 assert.deepEqual(r.classification.food.find(x=>x.id==='A').kcal,[10,0,40,0,0,0])
 validateFoodClassification({...world,prototypeFoodClassification:r.classification},s)
})
test('no purchasing power still permits physical spoilage',()=>{
 const r=prepareMerchantRegionalOpening(world,fixture(),{...args,buyerReserve:100})
 assert.equal(r.plan.sale.quantity,0)
 assert.equal(r.ledgerCheckpoint.state.food.get('merchant-food:A'),100-r.plan.spoilage.discarded)
 assert.equal(r.ledgerCheckpoint.state.industrialInventory.get('goods:A'),100)
})
