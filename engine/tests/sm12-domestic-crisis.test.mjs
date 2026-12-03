import {test} from 'node:test'
import assert from 'node:assert/strict'
import {domesticDiplomaticSupport,crisisExposure,civilianDiplomaticProfile,diplomaticPolicyAfter,threatInformation} from '../src/models/sm12.mjs'
test('population weighted support',()=>{assert.equal(domesticDiplomaticSupport([1,3],[1,0]),.25);assert.equal(domesticDiplomaticSupport([0],[1]),null)})
test('crisis exposure channels independent',()=>assert.deepEqual(crisisExposure(.5,[1,0,.5,1]),[.5,0,.25,.5]))
test('civilian and government relations independent',()=>assert.deepEqual(civilianDiplomaticProfile(-100,Array(6).fill(100)),{government:-100,channels:Array(6).fill(100)}))
test('policy inertia half-life',()=>assert.equal(diplomaticPolicyAfter(0,1,10,10),.5))
test('perceived threat differs from actual',()=>assert.deepEqual(threatInformation(.25,.75),{actual:.25,estimated:.75,error:.5}))
