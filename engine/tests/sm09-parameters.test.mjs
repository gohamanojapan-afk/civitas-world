import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sm09ParameterValues} from '../src/models/sm09-parameters.mjs'
test('source candidate values',()=>assert.deepEqual(sm09ParameterValues(),{"automaticSecularization":0,"formationMultiplier":1.5,"earlyFormationMultiplier":3,"affiliationHalfLife":20,"faithHalfLife":8,"trustHalfLife":5,"relationsHalfLife":30,"memoryHalfLife":150,"schismMultiplier":1,"fusionMultiplier":1,"earlyDiversityPreference":0.15}))
test('unknown and negative overrides rejected',()=>{assert.throws(()=>sm09ParameterValues({unknown:1}));assert.throws(()=>sm09ParameterValues({formationMultiplier:-1}))})
test('duration or fixed value constraint',()=>assert.throws(()=>sm09ParameterValues({automaticSecularization:1})))
