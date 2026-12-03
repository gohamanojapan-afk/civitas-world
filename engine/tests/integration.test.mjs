import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rk4Step,integrateFixed,stepConvergence} from '../src/models/integration.mjs'
test('constant derivative',()=>assert.ok(Math.abs(rk4Step(()=>2,0,1,3)-7)<1e-12))
test('exponential decay accuracy',()=>assert.ok(Math.abs(integrateFixed((t,x)=>-x,0,1,1,100)-Math.exp(-1))<1e-9))
test('step refinement detects coarse error',()=>{assert.equal(stepConvergence((t,x)=>-x,0,1,1,1,1e-6,0).converged,false);assert.equal(stepConvergence((t,x)=>-x,0,1,1,100,1e-8,0).converged,true)})
test('10000 year stationary equilibrium',()=>assert.equal(integrateFixed((t,x)=>1-x,0,1,10000,10000),1))
test('invalid rates and steps rejected',()=>{assert.throws(()=>rk4Step(()=>NaN,0,1,1));assert.throws(()=>integrateFixed(()=>1,0,0,1,0));assert.throws(()=>rk4Step(()=>1,0,0,-1))})
