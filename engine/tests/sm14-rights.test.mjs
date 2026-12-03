import {test} from 'node:test'
import assert from 'node:assert/strict'
import {exclusiveAreaBalance,assetRightsProfile,primarySupportPopulation,reintegrationEvaluation,resourceRightsProfile} from '../src/models/sm14.mjs'
test('exclusive area conserved',()=>{assert.deepEqual(exclusiveAreaBalance([.25,.5]),{allocated:.75,vacant:.25});assert.throws(()=>exclusiveAreaBalance([.8,.8]))})
test('asset operation does not transfer title',()=>assert.deepEqual(assetRightsProfile('old','local','local',1),{owner:'old',manager:'local',user:'local',operation:1}))
test('primary population conserved',()=>{let a=primarySupportPopulation(101,[.5,.25,.25]);assert.equal(a.reduce((s,v)=>s+v,0),101)})
test('reintegration not guaranteed by central capacity',()=>assert.ok(reintegrationEvaluation([1,0,0,0,0,0],Array(6).fill(1/6))<.2))
test('resource rights independent of sovereignty',()=>assert.deepEqual(resourceRightsProfile(['firm','firm','local','local','state']),['firm','firm','local','local','state']))
