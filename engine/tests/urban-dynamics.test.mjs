import {test} from 'node:test'
import assert from 'node:assert/strict'
import {urbanFormationHazard,urbanPopulationTier,urbanTierAfter,urbanFunctionProfile} from '../src/models/urban-dynamics.mjs'
const thresholds=[100,1000,5000,20000,100000,500000]
test('formation eligibility gates hazard',()=>assert.equal(urbanFormationHazard(Array(8).fill(1),Array(8).fill(1),1,4,.5,false),0))
test('formation responds to suitability',()=>assert.ok(urbanFormationHazard(Array(8).fill(1),Array(8).fill(1),1,4,.5,true)>urbanFormationHazard(Array(8).fill(0),Array(8).fill(1),1,4,.5,true)))
test('population tier boundaries',()=>{assert.equal(urbanPopulationTier(99,thresholds),0);assert.equal(urbanPopulationTier(100,thresholds),1);assert.equal(urbanPopulationTier(500000,thresholds),6)})
test('tier changes reversible and delayed',()=>{assert.equal(urbanTierAfter(6,2,1,3),6);assert.equal(urbanTierAfter(6,2,3,3),2);assert.equal(urbanTierAfter(2,6,3,3),6)})
test('urban functions independent',()=>{const p=urbanFunctionProfile([0,0,0,0,0,1,1,0,0,0]);assert.equal(p.science,1);assert.equal(p.administration,0)})
