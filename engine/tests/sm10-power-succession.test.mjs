import {test} from 'node:test'
import assert from 'node:assert/strict'
import {effectivePower,successionScore,successionCrisisHazard,localAutonomyAfter,authorityAfter,authorityDependency} from '../src/models/sm10.mjs'
test('unmobilizable resources confer no effective power',()=>assert.equal(effectivePower([100,50],[0,1],[1,1]),50))
test('succession weights alter ranking',()=>{const a=[1,0,0,0,0,0,0,0],b=[0,1,0,0,0,0,0,0];assert.ok(successionScore(a,a)>successionScore(b,a));assert.ok(successionScore(b,b)>successionScore(a,b))})
test('mediation reduces crisis hazard',()=>assert.ok(successionCrisisHazard(1,[1,1,1,1,1],[1,1,1,1,1])<successionCrisisHazard(1,[1,1,1,0,0],[1,1,1,1,1])))
test('local autonomy grows with weak central government',()=>{assert.ok(localAutonomyAfter(.2,1,0,0,1,1,5)>.9);assert.ok(localAutonomyAfter(.2,1,1,1,1,1,5)<.01)})
test('authority grows or declines',()=>{assert.ok(authorityAfter(.5,1,0,1,1,1)>.5);assert.ok(authorityAfter(.5,0,1,1,1,1)<.5)})
test('dependency denominator and bounds',()=>{assert.equal(authorityDependency(2,8),.25);assert.equal(authorityDependency(0,0),null);assert.throws(()=>authorityDependency(9,8),RangeError)})
