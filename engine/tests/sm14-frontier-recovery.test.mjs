import {test} from 'node:test'
import assert from 'node:assert/strict'
import {politicalFrontierAfter,frontierProfile,frontierGovernanceProfile,abandonedCapitalAfter,frontierBudgetAfter,civilizationMaintenanceProfile,restartProduction} from '../src/models/sm14.mjs'
test('frontier reversible and time consistent',()=>{assert.ok(politicalFrontierAfter(0,0,.12,.08,10)>.6);assert.ok(politicalFrontierAfter(1,1,.12,.08,10)<.5);let a=politicalFrontierAfter(.5,.4,.12,.08,3);assert.ok(Math.abs(politicalFrontierAfter(a,.4,.12,.08,7)-politicalFrontierAfter(.5,.4,.12,.08,10))<1e-12)})
test('political frontier and economy coexist',()=>assert.deepEqual(frontierProfile([0,0,0,1,1],100),{rates:[0,0,0,1,1],density:100}))
test('governance dimensions independent',()=>assert.deepEqual(frontierGovernanceProfile([0,0,0,0,1,1]),[0,0,0,0,1,1]))
test('abandoned capital persists and can be reused',()=>{assert.equal(abandonedCapitalAfter(100,0,10,0),100);assert.equal(restartProduction(100,{labor:1,capital:.5,material:1,energy:1,technology:1}),50)})
test('budget exact',()=>assert.equal(frontierBudgetAfter(10n,20n,40n),-10n))
test('civilization survives governance decline',()=>assert.deepEqual(civilizationMaintenanceProfile([1,1,1,0,1,1,1,1]),[1,1,1,0,1,1,1,1]))
