import {test} from 'node:test'
import assert from 'node:assert/strict'
import {personProfile,abilityAfter,personDeathProbability,personPolicyUtility,dynastyMemoryAfter} from '../src/models/sm10.mjs'
test('ability and traits independent',()=>assert.deepEqual(personProfile(Array(8).fill(100),Array(8).fill(0)),{abilities:Array(8).fill(100),traits:Array(8).fill(0)}))
test('ability grows or declines independently',()=>{assert.ok(abilityAfter(.5,1,1,1,1,0,1)>.5);assert.ok(abilityAfter(.5,0,0,1,1,1,1)<.5)})
test('ability constant rate subdivision',()=>{const f=(a,t)=>abilityAfter(a,.4,.8,.2,.3,.1,t);assert.ok(Math.abs(f(.3,10)-f(f(.3,5),5))<1e-12)})
test('death hazard',()=>{assert.equal(personDeathProbability(0,100),0);assert.ok(Math.abs(personDeathProbability(1,1)-(1-Math.exp(-1)))<1e-12)})
test('perceived policy utility',()=>assert.equal(personPolicyUtility([3,4],[2,1],2,1),7))
test('dynasty memory can revive without territory input',()=>{assert.ok(dynastyMemoryAfter(.1,1,1,.1,100)>.9);assert.ok(dynastyMemoryAfter(1,0,1,.1,100)<.001)})
