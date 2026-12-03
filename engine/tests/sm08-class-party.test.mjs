import {test} from 'node:test'
import assert from 'node:assert/strict'
import {posthumousInfluence,diversityAdjustedUtility,expectedClassTransition,partyTraits,partySupportStructure,partyFundsAfter,partyMergeUtility} from '../src/models/sm08.mjs'
test('posthumous influence can revive',()=>{assert.equal(posthumousInfluence(0,1,0,0,2,0,0,0,3),6);assert.ok(posthumousInfluence(1,0,0,0,0,0,0,1,1)<1)})
test('diversity optional',()=>assert.equal(diversityAdjustedUtility(2,0,1),2))
test('class transition preserves expected population',()=>{const m=Array.from({length:11},(_,i)=>Array.from({length:11},(_,j)=>j===(i+1)%11?1:0));const p=Array.from({length:11},(_,i)=>i);const r=expectedClassTransition(p,m);assert.equal(r.reduce((a,b)=>a+b,0),55);assert.equal(r[0],10);m[0][0]=1;assert.throws(()=>expectedClassTransition(p,m),RangeError)})
test('ten traits',()=>assert.deepEqual(partyTraits(Array(10).fill(.5)),Array(10).fill(.5)))
test('nested support counts',()=>{assert.deepEqual(partySupportStructure([100,50,20,5,1]),[100,50,20,5,1]);assert.throws(()=>partySupportStructure([100,50,60,5,1]),RangeError)})
test('party deficit visible',()=>assert.equal(partyFundsAfter(10n,[2n,3n],20n),-5n))
test('merge costs',()=>assert.equal(partyMergeUtility(3,4,5,6,7),-1))
