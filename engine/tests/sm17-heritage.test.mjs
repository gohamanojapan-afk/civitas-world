import {test} from 'node:test'
import assert from 'node:assert/strict'
import {culturalInfluenceProfile,culturalInfluenceShares,feasibleArtifactCopies,culturalRediscovery,culturalVitality,civilizationCultureProfile} from '../src/models/sm17.mjs'
test('six independent influence axes',()=>assert.deepEqual(culturalInfluenceProfile([1,0,1,0,1,0]),[1,0,1,0,1,0]))
test('relative influence shares',()=>{assert.deepEqual(culturalInfluenceShares([1,3]),[.25,.75]);assert.deepEqual(culturalInfluenceShares([0,0]),[0,0])})
test('copy production bottleneck',()=>assert.equal(feasibleArtifactCopies(100,20,10,30),10))
test('rediscovery conserves preserved information',()=>{assert.deepEqual(culturalRediscovery(100,20,30),{saved:100,accessible:50,dormant:50});assert.throws(()=>culturalRediscovery(100,20,81))})
test('candidate vitality index',()=>assert.equal(culturalVitality([1,0,0,0,0],[.2,.2,.2,.2,.2]),.2))
test('culture survives governance collapse',()=>assert.deepEqual(civilizationCultureProfile(0,.3,.9),{governance:0,economy:.3,culture:.9}))
