import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sm10ParameterValues} from '../src/models/sm10-parameters.mjs'
test('source values',()=>assert.deepEqual(sm10ParameterValues(),{"educationGrowth":0.04,"experienceGrowth":0.025,"dynastyMemoryHalfLife":150,"politicalAuthorityHalfLife":15,"religiousAuthorityHalfLife":30,"academicAuthorityHalfLife":20,"economicAuthorityHalfLife":10,"historicalAuthorityHalfLife":100,"titleAbuseSensitivity":1,"restorationMultiplier":1,"successionCrisisMultiplier":1,"authorityRecoveryMultiplier":1,"originalLineages":6,"failedLiberations":3}))
test('invalid overrides',()=>{assert.throws(()=>sm10ParameterValues({unknown:1}));assert.throws(()=>sm10ParameterValues({educationGrowth:-1}))})
test('fixed or duration constraints',()=>assert.throws(()=>sm10ParameterValues({originalLineages:7})))
