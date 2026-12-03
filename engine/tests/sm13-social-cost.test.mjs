import {test} from 'node:test'
import assert from 'node:assert/strict'
import {populationTransfer,warFiscalBalance,warFatigueAfter,socialBurden,warSocialProfile,capitalLossProfile} from '../src/models/sm13.mjs'
test('population conserved through transfer',()=>{assert.deepEqual(populationTransfer(90,10,20,5),{civilian:75,military:25});assert.throws(()=>populationTransfer(90,10,91,0))})
test('fiscal balance exact',()=>assert.equal(warFiscalBalance(10n,20n,5n,40n),-5n))
test('fatigue accumulates and recovers',()=>{assert.ok(warFatigueAfter(0,1,0,1)>.6);assert.ok(warFatigueAfter(1,0,1,1)<.4);assert.equal(warFatigueAfter(.5,0,0,10),.5)})
test('social burden weights',()=>assert.equal(socialBurden([1,0,0,0,0,0,0],[.25,.2,.15,.15,.1,.1,.05]),.25))
test('fatigue and support coexist',()=>assert.deepEqual(warSocialProfile(1,1),{fatigue:1,support:1}))
test('physical and value loss independent',()=>assert.deepEqual(capitalLossProfile(0,100),{physical:0,value:100}))
