import {test} from 'node:test'
import assert from 'node:assert/strict'
import {SM04_PARAMETERS,sm04ParameterValues} from '../src/models/sm04-parameters.mjs'
test('eight source candidates, seven active',()=>{assert.equal(SM04_PARAMETERS.length,8);assert.deepEqual(sm04ParameterValues(),{adultEnergy:2200,reserveMonths:24,grainElasticity:.2,farmHorizon:3,revolutionGain:.5,revolutionWindow:30,productivityPersistence:10})})
test('overrides isolated',()=>{assert.equal(sm04ParameterValues({reserveMonths:12}).reserveMonths,12);assert.equal(sm04ParameterValues().reserveMonths,24)})
test('invalid overrides rejected',()=>{assert.throws(()=>sm04ParameterValues({adultEnergy:-1}));assert.throws(()=>sm04ParameterValues({unknown:1}))})

test('C-008 historical SM04 coefficient cannot be applied or overridden',()=>{const old=SM04_PARAMETERS.find(p=>p.id==='SM04.soilRecovery');assert.equal(old.value,.02);assert.equal(old.supersededBy,'SM16.soilRecovery');assert.equal(Object.hasOwn(sm04ParameterValues(),'soilRecovery'),false);assert.throws(()=>sm04ParameterValues({soilRecovery:.02}))})
