import {test} from 'node:test'
import assert from 'node:assert/strict'
import {refugeeHazard,evacuationBalance,splitAdditiveStocks,mergeAdditiveStocks,mergeIntensiveAttribute,migrationDestinationUtility} from '../src/models/sm03.mjs'
test('refugee hazard external responses',()=>{assert.equal(refugeeHazard(2,.5,.5,1),.5);assert.equal(refugeeHazard(2,1,1,0),0)})
test('blocked evacuation preserves residents',()=>{assert.deepEqual(evacuationBalance(100,80,30),{evacuated:30,blocked:50,remaining:70});assert.throws(()=>evacuationBalance(10,11,5),RangeError)})
test('split merge preserves each stock including minorities',()=>{const a=[100,1,5000,200];const r=splitAdditiveStocks(a,[30,0,1200,50]);assert.deepEqual(mergeAdditiveStocks(r.remaining,r.transferred),a);assert.throws(()=>splitAdditiveStocks([1],[2]),RangeError)})
test('intensive attributes population weighted',()=>{assert.equal(mergeIntensiveAttribute(20,80,3,1),35);assert.throws(()=>mergeIntensiveAttribute(1,2,0,0),RangeError)})
test('destination utility',()=>assert.equal(migrationDestinationUtility([80,60],[.5,.5],20),50))
