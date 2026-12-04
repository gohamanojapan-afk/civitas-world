import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sm02ParameterValues} from '../src/models/sm02-parameters.mjs'
import {roadTravelTime} from '../src/models/sm02.mjs'
test('source road congestion',()=>{const p=sm02ParameterValues();assert.equal(p.earthRadius,6371);assert.equal(roadTravelTime(10,100,100,p.roadAlpha,p.roadBeta),11.5)})
test('range conversion and overrides',()=>{assert.equal(sm02ParameterValues().landConversionLow,.005);assert.equal(sm02ParameterValues({roadAlpha:0}).roadAlpha,0);assert.throws(()=>sm02ParameterValues({landConversionLow:1}))})
test('no obsolete grid count or invented resource rate',()=>{assert.throws(()=>sm02ParameterValues({tileCount:3000}));assert.throws(()=>sm02ParameterValues({resourceRecovery:1}))})
