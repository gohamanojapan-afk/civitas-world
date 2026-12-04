import {test} from 'node:test'
import assert from 'node:assert/strict'
import {industryDeclineProfile,regionalSpecialization,economicUpdateCadence} from '../src/models/industry-transition.mjs'
test('decline drivers independent',()=>assert.deepEqual(industryDeclineProfile(0,1,.5,0),{demand:0,obsolescence:1,capitalFlight:.5,supplyDisruption:0}))
test('specialization relative to world',()=>assert.deepEqual(regionalSpecialization([30,10],[50,50]),[1.5,.5]))
test('undefined specialization at zero output',()=>assert.deepEqual(regionalSpecialization([0,0],[0,0]),[null,null]))
test('monthly quarterly annual cadence',()=>{const x=economicUpdateCadence(0,12);assert.equal(x.production,12);assert.equal(x.employment,4);assert.equal(x.urbanFunctions,1)})
test('annual alternatives and no duplicate boundary',()=>{assert.equal(economicUpdateCadence(0,12,true,true).depreciation,1);assert.equal(economicUpdateCadence(12,13).urbanFunctions,0);assert.throws(()=>economicUpdateCadence(13,12))})
