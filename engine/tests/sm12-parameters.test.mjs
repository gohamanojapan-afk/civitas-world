import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sm12ParameterValues} from '../src/models/sm12-parameters.mjs'
test('source values',()=>assert.deepEqual(sm12ParameterValues(),{"relationRate":0.15,"minorMemoryHalfLife":20,"majorMemoryHalfLife":100,"commonThreatMultiplier":1.5,"ideologyMultiplier":1,"religionMultiplier":1,"economicDependencyMultiplier":1,"grievanceMultiplier":1,"gratitudeMultiplier":1}))
test('invalid overrides',()=>{assert.throws(()=>sm12ParameterValues({unknown:1}));assert.throws(()=>sm12ParameterValues({relationRate:-1}))})
test('fixed or duration constraints',()=>assert.throws(()=>sm12ParameterValues({minorMemoryHalfLife:0})))
