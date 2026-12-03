import {test} from 'node:test'
import assert from 'node:assert/strict'
import {diminishingReturn,relaxToward} from '../src/models/sm01.mjs'
test('SM-01 §6 saturation',()=>{assert.equal(diminishingReturn(0,5,100),0);assert.equal(diminishingReturn(5,5,100),50);assert.equal(diminishingReturn(Number.MAX_VALUE,Number.MAX_VALUE,100),50);assert.throws(()=>diminishingReturn(1,0,1),RangeError)})
test('SM-01 §17 relaxation and time partition',()=>{assert.equal(relaxToward(0,100,0,5),0);assert.ok(Math.abs(relaxToward(0,100,5,5)-100*(1-Math.exp(-1)))<1e-12);assert.ok(Math.abs(relaxToward(relaxToward(20,100,2,5),100,3,5)-relaxToward(20,100,5,5))<1e-12);assert.throws(()=>relaxToward(0,1,1,0),RangeError)})
