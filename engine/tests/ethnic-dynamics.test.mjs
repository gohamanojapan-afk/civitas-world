import {test} from 'node:test'
import assert from 'node:assert/strict'
import {refugeeReceptionProfile,marriageContactPotential,ethnicDivergenceScore,ethnicRevivalScore} from '../src/models/ethnic-dynamics.mjs'
test('reception pressure independent of conflict',()=>assert.deepEqual(refugeeReceptionProfile(100,20,{housing:110,food:150}),{total:120,shortfalls:{housing:10,food:0}}))
test('capacity expansion removes shortage',()=>assert.equal(refugeeReceptionProfile(100,20,{housing:120}).shortfalls.housing,0))
test('marriage contact bounded by smaller eligible group',()=>assert.equal(marriageContactPotential(100,20,.5,1),10))
test('no contact gives zero potential',()=>assert.equal(marriageContactPotential(100,20,0,1),0))
test('divergence not forced by a single axis',()=>assert.ok(ethnicDivergenceScore([0,0,0,1,0,0],Array(6).fill(1))<.2))
test('revival potential independent of current population',()=>assert.ok(Math.abs(ethnicRevivalScore(Array(7).fill(1),Array(7).fill(1))-1)<1e-12))
