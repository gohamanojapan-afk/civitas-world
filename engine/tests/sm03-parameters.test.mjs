import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sm03ParameterValues} from '../src/models/sm03-parameters.mjs'
test('source per mille rates converted to annual fractions',()=>{const p=sm03ParameterValues();assert.equal(p.premodernBirthLow,.03);assert.equal(p.lowMortalityHigh,.015);assert.equal(p.ethnicFormationScore,70)})
test('candidate ranges not hard limits',()=>assert.equal(sm03ParameterValues({premodernBirthHigh:.06}).premodernBirthHigh,.06))
test('fixed zero and ordered ranges',()=>{assert.throws(()=>sm03ParameterValues({automaticSecularization:.01}));assert.throws(()=>sm03ParameterValues({premodernBirthLow:.1}))})
