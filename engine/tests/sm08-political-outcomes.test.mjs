import {test} from 'node:test'
import assert from 'node:assert/strict'
import {unresolvedPoliticalPressure,politicalOutcomeProbabilities,factionIntegrationAfter,foreignPartySupportProfile,partitionFactionMembership} from '../src/models/sm08.mjs'
test('institutional reform reduces unresolved pressure',()=>{assert.equal(unresolvedPoliticalPressure(.8,1),0);assert.equal(unresolvedPoliticalPressure(.8,.5),.4)})
test('political outcomes mutually exclusive',()=>{const p=politicalOutcomeProbabilities([.2,.3,.1],2);assert.ok(Math.abs(p.none+p.events.reduce((a,b)=>a+b,0)-1)<1e-12);assert.equal(politicalOutcomeProbabilities([0,0,0],2).none,1)})
test('faction integration half life',()=>assert.equal(factionIntegrationAfter(0,1,15,15),.5))
test('foreign support does not imply policy control',()=>assert.deepEqual(foreignPartySupportProfile(.8,0),{organizationGain:.8,policyInfluence:0}))
test('faction partition conservation',()=>{assert.deepEqual(partitionFactionMembership(100,[40,60]),[40,60]);assert.throws(()=>partitionFactionMembership(100,[40,61]),RangeError)})
