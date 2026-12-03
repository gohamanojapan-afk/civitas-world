import {test} from 'node:test'
import assert from 'node:assert/strict'
import {delayedSignal,delayedRelaxation,memoryActivation,decayMemory} from '../src/models/sm01.mjs'
test('delayed signal uses only eligible history',()=>{let h=[{time:2,value:5},{time:4,value:8}];assert.equal(delayedSignal(h,5,2,0),5);assert.equal(delayedSignal(h,5,4,0),0)})
test('future and unordered history rejected',()=>{assert.throws(()=>delayedSignal([{time:6,value:1}],5,0,0));assert.throws(()=>delayedSignal([{time:2,value:1},{time:1,value:2}],5,0,0))})
test('relaxation begins only after onset',()=>{assert.equal(delayedRelaxation(0,100,0,5,6,2),0);assert.ok(Math.abs(delayedRelaxation(0,100,0,5,3,2)-100*(1-Math.exp(-1)))<1e-12)})
test('activation bounded and zero exposure identity',()=>{assert.equal(memoryActivation(20,100,0),20);assert.equal(memoryActivation(20,100,1000),100);assert.throws(()=>memoryActivation(101,100,1))})
test('decayed memory can be reactivated',()=>{let m=decayMemory(100,.1,20);assert.ok(memoryActivation(m,100,1)>m)})
