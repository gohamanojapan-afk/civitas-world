import {test} from 'node:test'
import assert from 'node:assert/strict'
import {diplomaticProfile,diplomaticMemoryAccumulation,diplomaticIdeologyDistance,threatRecognition,commonThreat,treatyUtility,importConcentration} from '../src/models/sm12.mjs'
test('signed diplomatic axes only',()=>{assert.equal(diplomaticProfile([-20,80,90,0,0,0,-50,-10,0,0,0,-30])[0],-20);assert.throws(()=>diplomaticProfile(Array(12).fill(-1)))})
test('memory accumulation and decay',()=>{assert.equal(diplomaticMemoryAccumulation(20,[10],[.5],0,2),30);assert.ok(diplomaticMemoryAccumulation(20,[0],[0],1,1)<20)})
test('ideology distance',()=>assert.equal(diplomaticIdeologyDistance([0,100],[100,100],[1,0]),100))
test('security assurance lowers perceived threat',()=>assert.ok(threatRecognition([1,1,1,1,1],Array(5).fill(1))<threatRecognition([1,1,1,1,0],Array(5).fill(1))))
test('shared third-party threat',()=>{assert.equal(commonThreat([1,0],[.25,1]),.5);assert.equal(commonThreat([],[]),0)})
test('treaty utility can be negative',()=>assert.equal(treatyUtility(2,3,1),-2))
test('import concentration',()=>{assert.equal(importConcentration([1,1]),.5);assert.equal(importConcentration([0]),null)})
