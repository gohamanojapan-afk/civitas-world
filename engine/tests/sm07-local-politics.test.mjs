import {test} from 'node:test'
import assert from 'node:assert/strict'
import {centralizationUtility,decentralizationUtility,separationHazard,policyUtility,politicalMobilization,autonomyProfile} from '../src/models/sm07.mjs'
test('centralization costs',()=>assert.equal(centralizationUtility(10,4,3,2),1))
test('decentralization benefits',()=>assert.equal(decentralizationUtility(5,4,2,1),6))
test('separation hazard',()=>{assert.equal(separationHazard(2,1,5,5),1);assert.ok(separationHazard(2,1,6,5)>1)})
test('signed policy benefits',()=>assert.equal(policyUtility([10,-2],[.5,.5],1,1),2))
test('grievance alone insufficient',()=>{assert.equal(politicalMobilization([1,0,1,1],[1,1,1,1]),0);assert.equal(politicalMobilization([.5,1,1,1],[1,1,1,1]),.5)})
test('independent autonomy axes',()=>{const l=[1,0,0,0,0],e=[0,1,0,0,0];assert.deepEqual(autonomyProfile(l,e),{legal:l,effective:e})})
