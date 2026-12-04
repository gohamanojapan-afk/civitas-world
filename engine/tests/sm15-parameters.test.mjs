import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sm15ParameterValues} from '../src/models/sm15-parameters.mjs'
test('source values',()=>assert.deepEqual(sm15ParameterValues(),{"earlyResearchLow":3,"earlyResearchHigh":5,"researchReturnsExponent":0.7,"researchStaffExponent":0.5,"researchFundingExponent":0.3,"researchEquipmentExponent":0.2,"initialAdoptionRate":0.015,"socialAdoptionRate":0.3,"technologyLossRate":0.02,"automaticSecularization":0}))
test('invalid overrides',()=>{assert.throws(()=>sm15ParameterValues({unknown:1}));assert.throws(()=>sm15ParameterValues({earlyResearchLow:-1}))})
test('fixed constraints and source alternatives',()=>{assert.throws(()=>sm15ParameterValues({automaticSecularization:1}));assert.throws(()=>sm15ParameterValues({earlyResearchLow:6}))})
