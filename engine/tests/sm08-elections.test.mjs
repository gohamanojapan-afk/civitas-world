import {test} from 'node:test'
import assert from 'node:assert/strict'
import {proportionalIntegerAllocation,integerClassTransition,hiddenSupportTransfer,votingUtility,coalitionMajority,revolutionHazard} from '../src/models/sm08.mjs'
test('integer seats and deterministic ties',()=>assert.deepEqual(proportionalIntegerAllocation(7,[1,1,1]),[3,2,2]))
test('integer class population conserved',()=>{const p=Array(11).fill(7),m=Array.from({length:11},()=>Array(11).fill(1/11));const r=integerClassTransition(p,m);assert.equal(r.reduce((a,b)=>a+b,0),77);assert.ok(r.every(Number.isSafeInteger))})
test('hidden transfer conserves supporters',()=>assert.deepEqual(hiddenSupportTransfer(25,5,10,2),{publicCount:17,hiddenCount:13}))
test('voting risk reduces utility',()=>assert.equal(votingUtility([1,1,1,1,1],[1,1,1,1,1]),3))
test('coalition majority and no double counting',()=>{assert.deepEqual(coalitionMajority([64,54,42,24,16],[0,1]),{held:118,total:200,majority:true});assert.throws(()=>coalitionMajority([64,54],[0,0]),RangeError)})
test('revolution hazard continuous',()=>{assert.equal(revolutionHazard(2,1,5,5),1);assert.ok(revolutionHazard(2,1,6,5)>1)})
