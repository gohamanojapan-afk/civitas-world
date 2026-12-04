import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sm14ParameterValues} from '../src/models/sm14-parameters.mjs'
test('source values',()=>assert.deepEqual(sm14ParameterValues(),{"frontierRate":0.12,"governanceRecoveryRate":0.08,"organizationMultiplier":1,"economicRecoveryMultiplier":1,"autonomyMultiplier":1,"domesticBurdenMultiplier":1,"originalLineages":6}))
test('invalid overrides',()=>{assert.throws(()=>sm14ParameterValues({unknown:1}));assert.throws(()=>sm14ParameterValues({frontierRate:-1}))})
test('fixed constraints and source alternatives',()=>{assert.throws(()=>sm14ParameterValues({originalLineages:7}));assert.throws(()=>sm14ParameterValues({legacyFrontierMultiplier:1.3}))})
