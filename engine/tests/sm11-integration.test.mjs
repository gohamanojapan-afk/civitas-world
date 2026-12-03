import {test} from 'node:test'
import assert from 'node:assert/strict'
import {integrationUtility,joiningProbability,sovereigntyProfile,votingShares,transactionCost,nationalIdentityAfter} from '../src/models/sm11.mjs'
test('integration benefits net of costs',()=>assert.equal(integrationUtility([4],[2],[3],[1]),5))
test('eligibility gates joining',()=>{assert.equal(joiningProbability(100,1,1,false),0);assert.ok(joiningProbability(1,1,1,true)>joiningProbability(-1,1,1,true))})
test('legal and effective sovereignty independent',()=>assert.deepEqual(sovereigntyProfile(Array(8).fill(0),Array(8).fill(1)).effective,Array(8).fill(1)))
test('voting shares sum to one',()=>{const s=votingShares([1,3],[3,1],[1,1],[.25,.25,.25,.25]);assert.deepEqual(s,[.5,.5])})
test('physical transport persists',()=>assert.equal(transactionCost(5,0,0,0,0),5))
test('identity responds to trust and discrimination',()=>{assert.ok(nationalIdentityAfter(.5,1,1,0,1,1,1)>.5);assert.ok(nationalIdentityAfter(.5,1,0,1,1,1,1)<.5)})
