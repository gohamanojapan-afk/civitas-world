import {test} from 'node:test'
import assert from 'node:assert/strict'
import {temperatureSuitability,cropSuitability,foodSourceProfile,foodResilience,farmInfrastructureProfile} from '../src/models/food-resilience.mjs'
test('temperature optimum and symmetric penalty',()=>{assert.equal(temperatureSuitability(20,20,5),1);assert.equal(temperatureSuitability(15,20,5),temperatureSuitability(25,20,5));assert.throws(()=>temperatureSuitability(20,20,0))})
test('required suitability axis can block output',()=>assert.equal(cropSuitability([1,1,1,0,1,1,1],Array(7).fill(1)),0))
test('fisheries can sustain supply without crops',()=>assert.equal(foodSourceProfile(0,10,90,0).total,100))
test('import disruption exposes shortage',()=>assert.deepEqual(foodResilience(100,40,60,10,20),{baseline:100,disrupted:70,baselineShortfall:0,disruptedShortfall:30}))
test('alternative supply can offset disruption',()=>assert.equal(foodResilience(100,40,60,20,40).disruptedShortfall,0))
test('farm infrastructure axes independent',()=>{assert.equal(farmInfrastructureProfile(0,1,1,1,1,1,1,1).seed,0);assert.throws(()=>farmInfrastructureProfile(2,1,1,1,1,1,1,1))})
