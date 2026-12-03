import {test} from 'node:test'
import assert from 'node:assert/strict'
import {seaLevelChange,emergentLandFraction,landAreaTransition,environmentalMigrationPressure,environmentalPolicyProfile} from '../src/models/sm16.mjs'
test('sea level components',()=>assert.equal(seaLevelChange(2,3,-1),4))
test('weighted elevation and progressive inundation',()=>{assert.equal(emergentLandFraction([0,2,4],[1,2,1],1),.75);assert.equal(emergentLandFraction([0,2,4],[1,2,1],3),.25)})
test('land loss and emergence',()=>{assert.deepEqual(landAreaTransition(100,.75,.25),{remaining:25,lost:50,gained:0});assert.deepEqual(landAreaTransition(100,.25,.75),{remaining:75,lost:0,gained:50})})
test('environmental pressure separate',()=>assert.equal(environmentalMigrationPressure([1,0],[.5,.5]),.5))
test('policy existence does not imply implementation',()=>assert.deepEqual(environmentalPolicyProfile(Array(7).fill(1),Array(7).fill(0)).actual,Array(7).fill(0)))
