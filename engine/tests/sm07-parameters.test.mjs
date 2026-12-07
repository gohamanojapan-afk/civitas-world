import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sm07ParameterValues} from '../src/models/sm07-parameters.mjs'
test('source candidate values',()=>assert.deepEqual(sm07ParameterValues(),{"formationReference":0.7,"formationYearsLow":5,"formationYearsHigh":20,"administrativeDelay":60,"populationExponent":0.9,"areaExponent":0.8,"supportHalfLife":2,"performanceHalfLife":5,"institutionTrustHalfLife":15,"historicalLegitimacyHalfLife":150,"autonomyHalfLife":10,"formationPopulationWeight":0.15,"formationEconomyWeight":0.2,"formationAdministrationWeight":0.2,"formationSecurityWeight":0.15,"formationCohesionWeight":0.15,"formationLegitimacyWeight":0.15}))
test('unknown and negative overrides rejected',()=>{assert.throws(()=>sm07ParameterValues({unknown:1}));assert.throws(()=>sm07ParameterValues({formationYearsLow:-1}))})
test('duration or fixed value constraint',()=>assert.throws(()=>sm07ParameterValues({formationYearsLow:21})))
