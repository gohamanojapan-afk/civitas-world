import {test} from 'node:test'
import assert from 'node:assert/strict'
import {technologyLayers,researchCapacity,researchOutput,discoveryProbability,retainedKnowledge,knowledgePreservationProfile,knowledgeTransfer} from '../src/models/sm15.mjs'
test('import adoption independent of domestic capacity',()=>assert.equal(technologyLayers(200,0,0,1).adoption,1))
test('research bottleneck',()=>assert.equal(researchCapacity([10,0,10],[.5,.3,.2],1),0))
test('diminishing returns',()=>assert.ok(researchOutput(10,0,1,1,.7)<10))
test('discovery zero hazard',()=>assert.equal(discoveryProbability(0,100),0))
test('preservation prevents loss',()=>{assert.equal(retainedKnowledge(100,.1,1,100),100);assert.ok(retainedKnowledge(100,.1,0,10)<37)})
test('dormant knowledge remains',()=>assert.equal(knowledgePreservationProfile([0,1,0,0],100,20).dormant,80))
test('knowledge transfer nonrival',()=>assert.equal(knowledgeTransfer(100,20,1,1,.1),8))
