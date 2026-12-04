import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sm08ParameterValues} from '../src/models/sm08-parameters.mjs'
test('source candidate values',()=>assert.deepEqual(sm08ParameterValues(),{"affinityDistance":2,"supportHalfLife":5,"classHalfLife":10,"partyHalfLife":2,"generationHalfLife":25,"memoryHalfLife":100,"factionHalfLife":15,"legacyRevolutionReference":0.667,"formationMultiplier":1,"earlyFormationMultiplier":3}))
test('unknown and negative overrides rejected',()=>{assert.throws(()=>sm08ParameterValues({unknown:1}));assert.throws(()=>sm08ParameterValues({supportHalfLife:-1}))})
test('duration or fixed value constraint',()=>assert.throws(()=>sm08ParameterValues({supportHalfLife:0})))
