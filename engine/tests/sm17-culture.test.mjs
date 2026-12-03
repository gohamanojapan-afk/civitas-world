import {test} from 'node:test'
import assert from 'node:assert/strict'
import {culturalProfile,culturalCreationHazard,culturalCreationProbability,culturalAdoptionAfter,artifactEvaluation,culturalCapitalAfter} from '../src/models/sm17.mjs'
test('uncapped cultural capital',()=>assert.equal(culturalProfile(1,10000,.5,.5,.5,.5).capital,10000))
test('creation hazard product',()=>assert.equal(culturalCreationHazard(2,[2,1,1,1,1],[1,1,1,1,1]),4))
test('creation probability',()=>assert.equal(culturalCreationProbability(0,10),0))
test('independent adoption and decay',()=>{assert.ok(Math.abs(culturalAdoptionAfter(0,[1],[1],1,100)-.5)<1e-12);assert.equal(culturalAdoptionAfter(.8,[],[],0,1),.8)})
test('artifact axes independent',()=>assert.deepEqual(artifactEvaluation([1,0,1,0,1,0,1,0]),[1,0,1,0,1,0,1,0]))
test('capital decay and loss boundary',()=>{assert.ok(Math.abs(culturalCapitalAfter(100,0,.1,0,10)-100/Math.E)<1e-12);assert.equal(culturalCapitalAfter(1,0,0,2,1),0)})
