import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stateFormationCapacity,stateFormationProbability,administrativeDemand,legitimacyEvaluation,legitimacyAfter,powerConcentration,reformUtility,administrativeReach} from '../src/models/sm07.mjs'
test('formation bottleneck',()=>{const w=Array(6).fill(1/6);assert.equal(stateFormationCapacity([1,1,1,1,1,0],w),0);assert.equal(stateFormationCapacity(Array(6).fill(1),w),1)})
test('formation eligibility and time',()=>{assert.equal(stateFormationProbability(.8,1,5,.5,1,false),0);assert.ok(stateFormationProbability(.8,1,5,.5,2,true)>stateFormationProbability(.8,1,5,.5,1,true))})
test('administrative demand increases with scale',()=>assert.equal(administrativeDemand(4,3,2,[1,2,3],[2,1]),28))
test('legitimacy differs by group weights',()=>{const v=[1,0,0,0,0,0,0,0];assert.equal(legitimacyEvaluation(v,[1,0,0,0,0,0,0,0]),1);assert.equal(legitimacyEvaluation(v,[0,1,0,0,0,0,0,0]),0)})
test('legitimacy loss and time subdivision',()=>{const a=legitimacyAfter(.8,0,1,1,.2,10);assert.ok(a<.8);assert.ok(Math.abs(a-legitimacyAfter(legitimacyAfter(.8,0,1,1,.2,5),0,1,1,.2,5))<1e-12)})
test('power concentration',()=>{assert.equal(powerConcentration([1,1,1,1]),.25);assert.equal(powerConcentration([0,2]),1);assert.equal(powerConcentration([0,0]),null)})
test('reform costs and administrative reach',()=>{assert.equal(reformUtility(10,4,7),-1);assert.ok(administrativeReach(10,60)>administrativeReach(100,60))})
