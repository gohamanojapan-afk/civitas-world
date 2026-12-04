import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sm18ParameterValues} from '../src/models/sm18-parameters.mjs'
test('source values',()=>assert.deepEqual(sm18ParameterValues(),{"contemporaryWeight":0.2,"causalWeight":0.3,"durationWeight":0.2,"memoryWeight":0.15,"uniquenessWeight":0.15,"goldenAgeDuration":30,"darkAgeDuration":30,"eraWindow":25,"peaceDuration":100,"evaluationInterval":10,"legacyReleaseRatio":0.8}))
test('invalid overrides',()=>{assert.throws(()=>sm18ParameterValues({unknown:1}));assert.throws(()=>sm18ParameterValues({contemporaryWeight:-1}))})
test('source constraints',()=>{assert.throws(()=>sm18ParameterValues({contemporaryWeight:.9}));assert.throws(()=>sm18ParameterValues({legacyReleaseRatio:2}))})
