import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ideologyBirthHazard,ideologyProfile,ideologyUtility,ideologySupportAfter,classConsciousnessAfter,partyFormationCapacity} from '../src/models/sm08.mjs'
test('knowledge and creativity required',()=>assert.equal(ideologyBirthHazard(1,0,1,1,1,1,1,1,1,1,1),0))
test('new ideology does not mutate ancestors',()=>{const p=Array(12).fill(90);assert.deepEqual(ideologyProfile([p],[1],Array(12).fill(20),1,Array(12).fill(0)),Array(12).fill(100));assert.equal(p[0],90)})
test('utility costs',()=>assert.equal(ideologyUtility([1,1,1,1,1],[1,1,1,1,1],2),3))
test('support conserved and stable softmax',()=>{const r=ideologySupportAfter([.5,.5],[1000,999],1,1,2);assert.ok(Math.abs(r[0]+r[1]-1)<1e-12);assert.ok(r[0]>.5)})
test('class consciousness without organization declines',()=>assert.ok(classConsciousnessAfter(.8,1,0,1,1,1,1,2)<.8))
test('party formation bottleneck',()=>assert.equal(partyFormationCapacity([1,1,1,1,0],[1,1,1,1,1]),0))
