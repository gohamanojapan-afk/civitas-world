import {test} from 'node:test'
import assert from 'node:assert/strict'
import {historicalMemoryAfter,legacyConditionAfter,impairedCivilizationAxes,personHistoricalProfile,reconciledHistoricalMemory} from '../src/models/sm18.mjs'
test('memory decay and reactivation',()=>{assert.ok(Math.abs(historicalMemoryAfter(100,.1,0,10)-100/Math.E)<1e-12);assert.equal(historicalMemoryAfter(10,0,2,5),20)})
test('legacy hysteresis and repeat eligibility',()=>{let s=legacyConditionAfter(false,0,.9,.8,.4,2,1);assert.equal(s.eligible,false);s=legacyConditionAfter(s.active,s.duration,.9,.8,.4,2,1);assert.equal(s.eligible,true);assert.equal(legacyConditionAfter(true,0,.6,.8,.4,2,1).eligible,false);assert.equal(legacyConditionAfter(true,0,.3,.8,.4,2,1).active,false);assert.equal(legacyConditionAfter(false,0,.9,.8,.4,2,2).eligible,true)})
test('one impaired axis is not all capacities',()=>assert.equal(impairedCivilizationAxes([0,1,1,1,1,1,1,1],Array(8).fill(.5)),1))
test('large impact can have negative assessment',()=>assert.deepEqual(personHistoricalProfile(Array(8).fill(1),-1),{impacts:Array(8).fill(1),assessment:-1}))
test('reconciliation reduces grievance independently',()=>assert.deepEqual(reconciledHistoricalMemory(5,10,.5),{gratitude:5,grievance:5}))
