import {test} from 'node:test'
import assert from 'node:assert/strict'
import {memberDependency,hegemonyNetBenefit,currencyUnionNetBenefit,residualRegionalShock,economicAutonomyProfile,partitionInheritedStock,competingLegitimacyProfile,reunificationCost,communityStability} from '../src/models/sm11.mjs'
test('directional dependency and absent demand',()=>{assert.deepEqual(memberDependency([5,0,0,0,0,0],[10,0,1,1,1,1]),[.5,null,0,0,0,0]);assert.throws(()=>memberDependency([2,0,0,0,0,0],[1,0,0,0,0,0]))})
test('hegemony can have negative net benefit',()=>assert.equal(hegemonyNetBenefit([5],[8]),-3))
test('currency union net benefit',()=>assert.equal(currencyUnionNetBenefit([10,2],[4,3]),5))
test('shock absorption cannot produce negative shock',()=>{assert.equal(residualRegionalShock(10,[1,2,3,1]),3);assert.equal(residualRegionalShock(10,[5,5,5,5]),0)})
test('autonomy domains independent',()=>assert.deepEqual(economicAutonomyProfile([1,0,1,0,1,0,1]),[1,0,1,0,1,0,1]))
test('inherited stock conserved',()=>{const a=partitionInheritedStock(101n,[1n,2n]);assert.equal(a.allocations.reduce((s,v)=>s+v,0n)+a.unallocated,101n)})
test('competing legitimacy independent',()=>assert.deepEqual(competingLegitimacyProfile([1,0,1,0,1,0]),[1,0,1,0,1,0]))
test('reunification costs sum',()=>assert.equal(reunificationCost([1,2,3,4,5]),15))
test('community stability responds to fiscal burden',()=>assert.ok(communityStability([1,1,1,1,0,0,0],Array(7).fill(1))>communityStability([1,1,1,1,0,0,1],Array(7).fill(1))))
