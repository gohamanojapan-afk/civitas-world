import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stockAfterFlows,logisticRate,relativeScale} from '../src/models/sm01.mjs'
test('stock flow balance',()=>{assert.equal(stockAfterFlows(100,20,30),90);assert.equal(stockAfterFlows(5,3,8),0);assert.throws(()=>stockAfterFlows(5,0,6),RangeError);assert.equal(stockAfterFlows(Number.MAX_VALUE,Number.MAX_VALUE,Number.MAX_VALUE),Number.MAX_VALUE)})
test('dynamic capacity rate',()=>{assert.equal(logisticRate(50,0.2,100),5);assert.equal(logisticRate(100,0.2,100),0);assert.equal(logisticRate(200,0.2,100),-40);assert.equal(logisticRate(0,0.2,100),0);assert.throws(()=>logisticRate(1,1,0),RangeError)})
test('dimensionless relative scale',()=>{assert.equal(relativeScale(50,100),0.5);assert.equal(relativeScale(-50,100),-0.5);assert.throws(()=>relativeScale(1,0),RangeError)})
