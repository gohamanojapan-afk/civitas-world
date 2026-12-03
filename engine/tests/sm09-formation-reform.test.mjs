import {test} from 'node:test'
import assert from 'node:assert/strict'
import {religionFormationHazard,doctrineProfile,religiousCompatibility,faithExperienceAfter,religiousOrganizationCapacity,religiousReformPressure,schismHazard} from '../src/models/sm09.mjs'
test('formation without crisis possible',()=>assert.equal(religionFormationHazard(2,[0,0,1,0,1],[1,1,1,1,1]),8))
test('doctrine axes independent',()=>{const v=Array(12).fill(100);v[1]=0;const p=doctrineProfile(v);assert.deepEqual(p,v);assert.notEqual(p,v)})
test('conversion burden reduces utility',()=>assert.equal(religiousCompatibility(Array(6).fill(1),Array(6).fill(1),2),4))
test('faith experience can strengthen or weaken',()=>{assert.ok(faithExperienceAfter(.5,1,0,1,1,1)>.5);assert.ok(faithExperienceAfter(.5,0,1,1,1,1)<.5);assert.equal(faithExperienceAfter(.5,0,0,1,1,1000),.5)})
test('organization resource constraint',()=>assert.equal(religiousOrganizationCapacity([1,1,0,1],[1,1,1,1]),0))
test('reform pressure weighted',()=>assert.equal(religiousReformPressure([1,0,0,0,0],[.5,.125,.125,.125,.125]),.5))
test('reform acceptance reduces schism hazard',()=>assert.ok(schismHazard(1,4,.8,.8,.2,.1)<schismHazard(1,4,.8,0,.2,.1)))
