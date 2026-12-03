import {test} from 'node:test'
import assert from 'node:assert/strict'
import {linearGrowthAfter,exponentialGrowthAfter,logisticGrowthAfter,thresholdReached} from '../src/models/sm01.mjs'
test('linear growth and depletion',()=>{assert.equal(linearGrowthAfter(10,2,3),16);assert.throws(()=>linearGrowthAfter(10,-4,3))})
test('exponential growth and decay',()=>{assert.ok(Math.abs(exponentialGrowthAfter(10,Math.log(2),2)-40)<1e-12);assert.equal(exponentialGrowthAfter(0,100,100),0)})
test('logistic equilibrium and bounds',()=>{assert.equal(logisticGrowthAfter(100,.1,100,20),100);assert.equal(logisticGrowthAfter(0,.1,100,20),0);assert.ok(logisticGrowthAfter(200,.1,100,20)<200)})
test('logistic timestep consistency',()=>{let a=logisticGrowthAfter(10,.1,100,20),b=logisticGrowthAfter(logisticGrowthAfter(10,.1,100,10),.1,100,10);assert.ok(Math.abs(a-b)<1e-10)})
test('threshold boundary',()=>{assert.equal(thresholdReached(5,5),true);assert.equal(thresholdReached(4,5),false)})
