import {test} from 'node:test'
import assert from 'node:assert/strict'
import {exileDestinationScore,dynastyRestorationScore,exileRetainedResources,exileSupportProfile,rivalAuthorityRecognition} from '../src/models/sm10.mjs'
test('destination weights matter',()=>assert.equal(exileDestinationScore([1,0,0,0,0,0,0,0],[1,0,0,0,0,0,0,0]),1))
test('restoration score bounded',()=>assert.ok(Math.abs(dynastyRestorationScore(Array(6).fill(1),Array(6).fill(1/6))-1)<1e-12))
test('immovable assets not transferred',()=>assert.deepEqual(exileRetainedResources([100,50],[.5,1],[true,false]),[50,0]))
test('support does not force autonomy',()=>assert.equal(exileSupportProfile(Array(5).fill(1),.8).autonomy,.8))
test('recognition may coexist by domain',()=>assert.deepEqual(rivalAuthorityRecognition(Array(6).fill(.8),Array(6).fill(.7))[0],{old:.8,exile:.7}))
