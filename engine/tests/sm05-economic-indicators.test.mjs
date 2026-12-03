import {test} from 'node:test'
import assert from 'node:assert/strict'
import {skillAfter,wageAfter,industrialDependencies,realValueAdded,perCapitaOutput,industrialInventoryAfter} from '../src/models/sm05.mjs'
test('skill acquisition and attrition',()=>{assert.ok(skillAfter(.5,1,0,0,1)>.5);assert.ok(skillAfter(.5,0,0,1,1)<.5);assert.equal(skillAfter(.5,0,0,0,1),.5)})
test('wage floor and adjustment',()=>{assert.equal(wageAfter(10,[-1,0,0,0],[1,1,1,1],8,1),8);assert.ok(wageAfter(10,[1,0,0,0],[1,1,1,1],0,1)>10)})
test('independent dependency axes',()=>assert.deepEqual(industrialDependencies([1,0,.5,0,0,0]),{imports:1,supplier:0,technology:.5,logistics:0,demand:0,finance:0}))
test('constant-price value added',()=>assert.equal(realValueAdded([{outputQuantity:10,baseOutputPrice:5,inputs:[{quantity:4,basePrice:2}]}]),42))
test('per capita output',()=>{assert.equal(perCapitaOutput(100,20),5);assert.equal(perCapitaOutput(0,0),null)})
test('inventory conservation',()=>{assert.equal(industrialInventoryAfter(100,20,10,30,40,5),55);assert.throws(()=>industrialInventoryAfter(1,0,0,2,0,0),RangeError)})
