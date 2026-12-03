import {test} from 'node:test'
import assert from 'node:assert/strict'
import {disasterProbabilities,disasterLoss,compoundDisasterLoss,disasterRecoveryCapacity,recoveryResourceBalance,infrastructureRecovery,effectiveAdaptation} from '../src/models/sm16.mjs'
test('eight hazard marginals',()=>{assert.deepEqual(disasterProbabilities(Array(8).fill(0),1),Array(8).fill(0));assert.ok(Math.abs(disasterProbabilities(Array(8).fill(1),1)[0]-(1-Math.exp(-1)))<1e-12)})
test('exposure and vulnerability',()=>assert.equal(disasterLoss(100,.2),20))
test('compound losses do not exceed stock',()=>assert.deepEqual(compoundDisasterLoss(100,[.5,.5]),{remaining:25,losses:[50,25],total:75}))
test('recovery bottleneck',()=>assert.equal(disasterRecoveryCapacity([1,1,.2,1,1,1]),.2))
test('shared recovery budget',()=>{assert.equal(recoveryResourceBalance(100,[30,40]),30);assert.throws(()=>recoveryResourceBalance(100,[60,60]))})
test('recovery trajectory',()=>{assert.equal(infrastructureRecovery(.4,0,0,10),.4);assert.ok(infrastructureRecovery(.4,.1,.05,10)>.4)})
test('unused technology gives no protection',()=>assert.equal(effectiveAdaptation(1,0,1),0))
