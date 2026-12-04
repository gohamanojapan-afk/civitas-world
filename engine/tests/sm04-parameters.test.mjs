import {test} from 'node:test'
import assert from 'node:assert/strict'
import {SM04_PARAMETERS,sm04ParameterValues} from '../src/models/sm04-parameters.mjs'
test('eight source candidates',()=>{assert.equal(SM04_PARAMETERS.length,8);assert.deepEqual(sm04ParameterValues(),{adultEnergy:2200,reserveMonths:24,grainElasticity:.2,farmHorizon:3,soilRecovery:.02,revolutionGain:.5,revolutionWindow:30,productivityPersistence:10})})
test('overrides isolated',()=>{assert.equal(sm04ParameterValues({reserveMonths:12}).reserveMonths,12);assert.equal(sm04ParameterValues().reserveMonths,24)})
test('invalid overrides rejected',()=>{assert.throws(()=>sm04ParameterValues({adultEnergy:-1}));assert.throws(()=>sm04ParameterValues({unknown:1}))})
