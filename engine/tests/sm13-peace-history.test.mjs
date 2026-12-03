import {test} from 'node:test'
import assert from 'node:assert/strict'
import {occupationPolicyProfile,residentResponseProfile,peaceDurability,worldWarScale,historicalWarEvaluation} from '../src/models/sm13.mjs'
test('legal and actual policies independent',()=>assert.deepEqual(occupationPolicyProfile(Array(8).fill(1),Array(8).fill(0)),{legal:Array(8).fill(1),actual:Array(8).fill(0)}))
test('resident responses independent',()=>assert.deepEqual(residentResponseProfile([1,0,1,0,1,0]),[1,0,1,0,1,0]))
test('peace durability grievance axis reversed',()=>{assert.equal(peaceDurability([1,1,1,1,1,0],[0,0,0,0,0,1]),1);assert.equal(peaceDurability([1,1,1,1,1,1],[0,0,0,0,0,1]),0)})
test('historical scale candidate weights',()=>assert.equal(worldWarScale(1,0,0,0,[.3,.3,.2,.2]),30))
test('later evaluation independent',()=>assert.deepEqual(historicalWarEvaluation(Array(6).fill(0),Array(6).fill(1)),{contemporary:Array(6).fill(0),later:Array(6).fill(1)}))
