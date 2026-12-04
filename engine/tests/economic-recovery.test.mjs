import {test} from 'node:test'
import assert from 'node:assert/strict'
import {recoveryCapacityProfile,industrialChangeSustained,economicCenterShares,economicFeedbackSignals,urbanRecoveryScore} from '../src/models/economic-recovery.mjs'
test('recovery constrained by missing supply',()=>assert.equal(recoveryCapacityProfile(100,80,90,100,0).capacity,0))
test('reused equipment permits recovery',()=>assert.equal(recoveryCapacityProfile(100,80,90,100,70).capacity,70))
test('single invention cannot qualify',()=>assert.equal(industrialChangeSustained([2,0,0,0,0],[1,1,1,1,1],30,30).sustained,false))
test('duration and all axes required',()=>{assert.equal(industrialChangeSustained([2,2,2,2,2],[1,1,1,1,1],29,30).sustained,false);assert.equal(industrialChangeSustained([2,2,2,2,2],[1,1,1,1,1],30,30).sustained,true)})
test('later region can overtake incumbent',()=>assert.deepEqual(economicCenterShares([20,80]),[.2,.8]))
test('oversupply and loss signals independent',()=>assert.deepEqual(economicFeedbackSignals(80,100,30,10,-5,.2),{demandGap:-20,inventoryExcess:20,profit:-5,credit:.2}))
test('urban recovery retains heritage contribution',()=>assert.equal(urbanRecoveryScore(0,1,0,0,[1,1,1,1]),.25))
