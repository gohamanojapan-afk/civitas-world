import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sm13ParameterValues} from '../src/models/sm13-parameters.mjs'
test('source values',()=>assert.deepEqual(sm13ParameterValues(),{"fatigueMultiplier":1,"fiscalBurdenMultiplier":1,"occupationCostMultiplier":1,"recoveryMultiplier":1,"loyaltyMultiplier":1,"interventionMultiplier":1,"failedLiberations":3}))
test('invalid overrides',()=>{assert.throws(()=>sm13ParameterValues({unknown:1}));assert.throws(()=>sm13ParameterValues({fatigueMultiplier:-1}))})
test('fixed constraints and source alternatives',()=>{assert.throws(()=>sm13ParameterValues({failedLiberations:4}));})
