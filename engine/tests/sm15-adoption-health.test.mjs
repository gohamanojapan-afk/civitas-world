import {test} from 'node:test'
import assert from 'node:assert/strict'
import {technologyOutput,adoptionAfter,medicalProfile,effectiveHealthcare,healthcareCoverage,sharedHealthcare,sanitationProfile} from '../src/models/sm15.mjs'
test('production bottleneck',()=>assert.equal(technologyOutput(100,[1,1,.2,1,1]),20))
test('adoption bounded and reversible',()=>{assert.equal(adoptionAfter(.8,.1,.3,1,0,10,.4),.4);assert.ok(adoptionAfter(.8,0,0,0,.2,10,1)<.2)})
test('medical axes independent',()=>assert.deepEqual(medicalProfile([1,1,1,0,0,0,1,0]),[1,1,1,0,0,0,1,0]))
test('effective care limited by resources',()=>assert.equal(effectiveHealthcare(1,[1,.25,1,1]),.25))
test('coverage bounded',()=>{assert.equal(healthcareCoverage(10,20),.5);assert.equal(healthcareCoverage(0,0),1)})
test('shared resource not duplicated',()=>assert.deepEqual(sharedHealthcare(50,[20,80]),[10,40]))
test('sanitation independent',()=>assert.deepEqual(sanitationProfile([1,0,1,0,1,0]),[1,0,1,0,1,0]))
