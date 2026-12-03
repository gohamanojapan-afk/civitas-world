import {test} from 'node:test'
import assert from 'node:assert/strict'
import {culturalTransmissionChannels,feasibleCulturalFunding,tourismEnvironmentalLoads,culturalPoliticalProfile,historicalClaimProfile} from '../src/models/sm17.mjs'
test('ten channels',()=>{assert.deepEqual(culturalTransmissionChannels(Array(10).fill(.2)),Array(10).fill(.2));assert.throws(()=>culturalTransmissionChannels([1]))})
test('funding constraint',()=>assert.equal(feasibleCulturalFunding(100,20),20))
test('visitor day loads',()=>assert.deepEqual(tourismEnvironmentalLoads(10,[2,3]),[20,30]))
test('affinity independent of political support',()=>assert.deepEqual(culturalPoliticalProfile(1,0),{affinity:1,support:0}))
test('historical claim independent of legal title',()=>assert.deepEqual(historicalClaimProfile(1,0,.2,.3),[1,0,.2,.3]))
