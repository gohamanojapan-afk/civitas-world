import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sm17ParameterValues} from '../src/models/sm17-parameters.mjs'
test('source values',()=>assert.deepEqual(sm17ParameterValues(),{"creationMultiplier":1,"transmissionMultiplier":1,"fusionMultiplier":1,"preferenceHalfLife":20,"ethnicMemoryHalfLife":150,"authorityHalfLife":50,"travelCostSensitivity":3,"tourismElasticity":1.3,"goldenAgeDuration":30,"initialCivilizationMultiplier":2}))
test('invalid overrides',()=>{assert.throws(()=>sm17ParameterValues({unknown:1}));assert.throws(()=>sm17ParameterValues({creationMultiplier:-1}))})
test('source constraints',()=>{assert.throws(()=>sm17ParameterValues({preferenceHalfLife:0}));})
