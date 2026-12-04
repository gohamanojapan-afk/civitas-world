import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sm16ParameterValues} from '../src/models/sm16-parameters.mjs'
test('source values',()=>assert.deepEqual(sm16ParameterValues(),{"forestRegeneration":0.03,"soilRecovery":0.01,"infrastructureRecovery":0.12}))
test('invalid overrides',()=>{assert.throws(()=>sm16ParameterValues({unknown:1}));assert.throws(()=>sm16ParameterValues({forestRegeneration:-1}))})
test('source constraints',()=>{assert.throws(()=>sm16ParameterValues({disasterRate:1}));})
