import {test} from 'node:test'
import assert from 'node:assert/strict'
import {integerAffiliations,propagationChannels,inheritedFaithDistribution,religiousBudgetChange,feasibleClergyTraining,religiousExpressionTransfer,feasibleReligiousAid} from '../src/models/sm09.mjs'
test('affiliation conserves integer population including unaffiliated',()=>{const r=integerAffiliations([101,55,0],[[.5,.3,.2],[.1,.8,.1],[0,0,1]]);assert.equal(r.reduce((a,b)=>a+b,0),156);assert.ok(r.every(Number.isSafeInteger));assert.throws(()=>integerAffiliations([1.5,2],[[1,0],[0,1]]),RangeError)})
test('nine channels independent',()=>{const v=[1,0,0,0,0,0,0,0,0];assert.deepEqual(propagationChannels(v),v);assert.notEqual(propagationChannels(v),v)})
test('inheritance distribution normalized',()=>assert.deepEqual(inheritedFaithDistribution([3,1]),[.75,.25]))
test('religious budget exact',()=>assert.equal(religiousBudgetChange([10n,20n,30n,40n],110n),-10n))
test('training capacity limited',()=>assert.equal(feasibleClergyTraining(100,40,80,60),40))
test('expression preserves population',()=>assert.deepEqual(religiousExpressionTransfer(90,10,20,5),{publicCount:75,hiddenCount:25}))
test('aid cannot exceed resources',()=>assert.equal(feasibleReligiousAid(100,20,80),20))
