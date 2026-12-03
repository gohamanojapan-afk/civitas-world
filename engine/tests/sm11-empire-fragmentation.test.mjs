import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fiscalTransfers,empireScore,empireAttributes,imperialAdministrativeLoad,separationMovementHazard,postSplitSupply} from '../src/models/sm11.mjs'
test('fiscal allocation conserves integer budget',()=>{assert.deepEqual(fiscalTransfers(10n,[1n,2n],[1n,1n]),{allocations:[3n,7n],unallocated:0n});assert.deepEqual(fiscalTransfers(10n,[1n],[0n]),{allocations:[0n],unallocated:10n})})
test('empire score weighted',()=>assert.equal(empireScore([1,0],[.25,.75]),.25))
test('empire attributes overlap',()=>assert.deepEqual(empireAttributes(Array(8).fill(1)),Array(8).fill(1)))
test('administrative load and zero capacity',()=>{assert.deepEqual(imperialAdministrativeLoad([10],[2],[3],30),{demand:60,ratio:2});assert.equal(imperialAdministrativeLoad([10],[2],[3],0).ratio,null)})
test('mediation reduces separation hazard',()=>assert.ok(separationMovementHazard(1,[1,1,1,1,1,1],Array(6).fill(1))<separationMovementHazard(1,[1,1,1,1,0,0],Array(6).fill(1))))
test('trade and aid fill remaining gap only',()=>{assert.equal(postSplitSupply([.5,0],.5,.5).bottleneck,.75);assert.equal(postSplitSupply([0,1],0,0).bottleneck,0)})
