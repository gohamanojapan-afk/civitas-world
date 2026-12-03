import {test} from 'node:test'
import assert from 'node:assert/strict'
import {demographicRatesAfter,capacityProfile,capacityShortfalls,retainedCapacity} from '../src/models/demographic-response.mjs'
test('mortality can fall or rise without fixed stages',()=>{assert.ok(demographicRatesAfter(.04,.03,.04,.01,10,20,5).death<.03);assert.ok(demographicRatesAfter(.02,.01,.02,.04,10,20,5).death>.01)})
test('six independent capacities',()=>assert.deepEqual(capacityProfile(100,50,90,80,70,60),{food:100,housing:50,water:90,medical:80,employment:70,logistics:60}))
test('shortfalls do not truncate population',()=>assert.deepEqual(capacityShortfalls(120,{food:100,housing:150,water:0}),{food:20,housing:0,water:120}))
test('retained infrastructure differs by domain',()=>assert.deepEqual(retainedCapacity({food:100,housing:100},{food:.2,housing:.9}),{food:20,housing:90}))
test('invalid capacities and retention rejected',()=>{assert.throws(()=>capacityProfile(-1,0,0,0,0,0));assert.throws(()=>retainedCapacity({food:100},{food:1.1}))})
