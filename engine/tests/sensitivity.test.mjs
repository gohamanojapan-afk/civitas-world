import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parameterSensitivity,evaluateBoundaryCases,outputRange} from '../src/models/sensitivity.mjs'
test('linear sensitivity',()=>assert.deepEqual(parameterSensitivity(x=>2*x,2,1,3),{center:4,lower:2,upper:6,slope:2,elasticity:1}))
test('zero baseline output has undefined elasticity',()=>assert.equal(parameterSensitivity(x=>x-2,2,1,3).elasticity,null))
test('boundary diagnostics preserve failures',()=>{const r=evaluateBoundaryCases(x=>1/x,[{id:'zero',input:0},{id:'one',input:1}]);assert.equal(r[0].ok,false);assert.equal(r[1].value,1)})
test('output range',()=>assert.deepEqual(outputRange([-2,3,1]),{min:-2,max:3,span:5}))
test('invalid inputs rejected',()=>{assert.throws(()=>parameterSensitivity(x=>x,1,1,2));assert.throws(()=>outputRange([Infinity]));assert.throws(()=>outputRange([]))})
