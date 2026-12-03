import {test} from 'node:test'
import assert from 'node:assert/strict'
import {economicInstitutionProfile,monetaryAdjustment,delayedPolicySignal,nonnegativeWeightedGini,foreignReserveCoverage} from '../src/models/sm06.mjs'
test('independent institutional axes',()=>{const p=economicInstitutionProfile([95,90,25,30,90,85,40,90]);assert.equal(p.privateProperty,95);assert.equal(p.stateIntervention,25);assert.throws(()=>economicInstitutionProfile(Array(8).fill(101)),RangeError)})
test('half life and time subdivision',()=>{assert.equal(monetaryAdjustment(0,1,5,5),.5);assert.ok(Math.abs(monetaryAdjustment(monetaryAdjustment(0,1,2,5),1,3,5)-.5)<1e-12)})
test('policy delay',()=>{assert.equal(delayedPolicySignal([1,2,3],2),1);assert.equal(delayedPolicySignal([1],2),null)})
test('weighted inequality',()=>{assert.equal(nonnegativeWeightedGini([{value:10,population:2},{value:10,population:3}]),0);assert.equal(nonnegativeWeightedGini([{value:0,population:1},{value:10,population:1}]),.5)})
test('reserve coverage',()=>{assert.equal(foreignReserveCoverage(50,100),.5);assert.equal(foreignReserveCoverage(50,0),null)})

test('equal positive-population holdings ignore empty groups',()=>assert.equal(nonnegativeWeightedGini([{value:0,population:0},{value:10,population:2},{value:10,population:3}]),0))
