import {test} from 'node:test'
import assert from 'node:assert/strict'
import {historicalSignificance,newsScopeProfile,historicalEvaluationProfile,uniqueCausalContribution,civilizationProsperity,continuousConditionDuration} from '../src/models/sm18.mjs'
test('retrospective significance',()=>assert.ok(Math.abs(historicalSignificance([0,1,1,1,1],Array(5).fill(.2))-.8)<1e-12))
test('news scope independent',()=>assert.deepEqual(newsScopeProfile(0,1,.5,.3),{world:0,nation:1,region:.5,civilization:.3}))
test('historical perspectives independent',()=>assert.deepEqual(historicalEvaluationProfile([1,0,1,0,.5]),[1,0,1,0,.5]))
test('causal duplicate IDs counted once',()=>assert.equal(uniqueCausalContribution([{id:'a',significance:1,contribution:.5},{id:'a',significance:1,contribution:.25},{id:'b',significance:1,contribution:.25}]),.75))
test('prosperity geometric index',()=>{assert.ok(Math.abs(civilizationProsperity(Array(8).fill(.5),Array(8).fill(.125))-.5)<1e-12);assert.equal(civilizationProsperity([0,1,1,1,1,1,1,1],Array(8).fill(.125)),0)})
test('continuous condition resets',()=>{assert.equal(continuousConditionDuration(9,true,1),10);assert.equal(continuousConditionDuration(9,false,1),0)})
