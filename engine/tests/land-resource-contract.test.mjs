import {test} from 'node:test'
import assert from 'node:assert/strict'
import {terrainLayerProfile,regionalConditionProfile,validateResourceClass,resourceRightsProfile} from '../src/models/land-resource-contract.mjs'
test('each terrain layer conserves area independently',()=>{const x={relief:[{id:'plain',area:60},{id:'hill',area:40}],cover:[{id:'forest',area:100}]};assert.deepEqual(terrainLayerProfile(x,100,0),x)})
test('overlapping category totals rejected',()=>assert.throws(()=>terrainLayerProfile({cover:[{id:'a',area:80},{id:'b',area:80}]},100,0)))
test('frontier and autonomy can coexist',()=>assert.deepEqual(regionalConditionProfile(.1,.2,.9,.95),{undeveloped:.1,degraded:.2,frontier:.9,autonomy:.95}))
test('resource classes distinct',()=>{assert.equal(validateResourceClass('naturalEnergyFlow'),'naturalEnergyFlow');assert.throws(()=>validateResourceClass('unknown'))})
test('foreign resource revenue holder independent',()=>{const x={location:'tile',territorialAuthority:'A',depositOwner:'A',extractionHolder:'B',revenueHolder:'B',exportHolder:'C'};assert.deepEqual(resourceRightsProfile(x),x);assert.throws(()=>resourceRightsProfile({...x,exportHolder:null}))})
