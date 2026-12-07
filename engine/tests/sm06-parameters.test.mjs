import {test} from 'node:test'
import assert from 'node:assert/strict'
import {SM06_PARAMETERS,sm06ParameterValues} from '../src/models/sm06-parameters.mjs'
test('source values',()=>{const p=sm06ParameterValues();assert.equal(SM06_PARAMETERS.filter(p=>p.history[0].reason.includes('§90')).length,10);assert.equal(SM06_PARAMETERS.length,18);assert.equal(p.inflationTarget,.02);assert.equal(p.capitalRatio,.08);assert.equal(p.policyDelayHigh,6)})
test('overrides isolated',()=>{assert.equal(sm06ParameterValues({capitalRatio:.12}).capitalRatio,.12);assert.equal(sm06ParameterValues().capitalRatio,.08)})
test('invalid durations and ratios rejected',()=>{assert.throws(()=>sm06ParameterValues({policyDelayLow:7}));assert.throws(()=>sm06ParameterValues({currencyTrustHalfLife:0}));assert.throws(()=>sm06ParameterValues({capitalRatio:2}))})
