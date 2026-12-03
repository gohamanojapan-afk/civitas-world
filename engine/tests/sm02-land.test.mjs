import {test} from 'node:test'
import assert from 'node:assert/strict'
import {terrainCostMultiplier,landAreaResidual,landConversionProposal,intensiveLandOutput,capitalizedLandValue,infrastructureConditionAfter} from '../src/models/sm02.mjs'
test('technology reduces terrain cost',()=>{assert.equal(terrainCostMultiplier(4,50,.04),2);assert.equal(terrainCostMultiplier(4,0,.04),4)})
test('land conservation residual',()=>{assert.equal(landAreaResidual(80,Array(8).fill(10)),0);assert.equal(landAreaResidual(79,Array(8).fill(10)),-1)})
test('conversion constrained by minimum',()=>assert.equal(landConversionProposal(100,40,20,60,0),10))
test('intensive output',()=>assert.equal(intensiveLandOutput(10,4,.5,3),60))
test('capitalization domain',()=>{assert.equal(capitalizedLandValue(100,.1,0,0),1000);assert.equal(capitalizedLandValue(100,.1,0,.1),null)})
test('infrastructure exact integration',()=>{const a=infrastructureConditionAfter(1,.03,.02,.04,100);assert.ok(Math.abs(a-1/3)<.001);assert.equal(infrastructureConditionAfter(.5,0,0,0,10),.5);assert.ok(Math.abs(infrastructureConditionAfter(infrastructureConditionAfter(1,.03,.02,.04,50),.03,.02,.04,50)-a)<1e-12)})
