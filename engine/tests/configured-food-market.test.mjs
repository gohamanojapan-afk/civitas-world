import {test} from 'node:test'
import assert from 'node:assert/strict'
import {configuredGrainDemand} from '../src/models/configured-food-market.mjs'
test('SM04 §32 source elasticity and price response',()=>{
 const input={baseDemand:100,price:2,basePrice:1}
 assert.ok(Math.abs(configuredGrainDemand(input)-100*2**(-.2))<1e-10)
 assert.equal(configuredGrainDemand(input,{grainElasticity:0}),100)
 assert.ok(configuredGrainDemand({...input,price:.5})>100)
})
test('invalid prices and elasticity rejected without changing configuration',()=>{
 const input={baseDemand:100,price:2,basePrice:1}
 assert.throws(()=>configuredGrainDemand({...input,price:0}))
 assert.throws(()=>configuredGrainDemand(input,{grainElasticity:-1}))
 assert.ok(configuredGrainDemand(input)<100)
})
