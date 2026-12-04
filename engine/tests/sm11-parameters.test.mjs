import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sm11ParameterValues} from '../src/models/sm11-parameters.mjs'
test('source values',()=>assert.deepEqual(sm11ParameterValues(),{"integrationMultiplier":1.5,"separationMultiplier":1,"hegemonyMultiplier":1,"economicIdentityRate":0.025,"socialIdentityRate":0.04,"identityMemoryHalfLife":100,"institutionYearsLow":5,"institutionYearsHigh":20,"industryYearsLow":5,"industryYearsHigh":30}))
test('invalid overrides',()=>{assert.throws(()=>sm11ParameterValues({unknown:1}));assert.throws(()=>sm11ParameterValues({integrationMultiplier:-1}))})
test('fixed or duration constraints',()=>assert.throws(()=>sm11ParameterValues({industryYearsLow:31})))
