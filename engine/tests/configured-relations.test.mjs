import {test} from 'node:test'
import assert from 'node:assert/strict'
import {configuredHistoricalSignificance,configuredHistoricalMemory,configuredTravelDemand,configuredDiplomaticRelation} from '../src/models/configured-relations.mjs'
test('historical weights reach calculation',()=>assert.equal(configuredHistoricalSignificance([0,1,0,0,0]),.3))
test('shared memory half lives applied once',()=>{for(const [kind,years] of [['minorDiplomatic',20],['majorDiplomatic',100],['ethnicCulture',150]])assert.ok(Math.abs(configuredHistoricalMemory(100,0,years,kind)-50)<1e-10)})
test('shared memory override and invalid kind',()=>{assert.ok(Math.abs(configuredHistoricalMemory(100,0,10,'minorDiplomatic',{minorMemoryHalfLife:10})-50)<1e-10);assert.throws(()=>configuredHistoricalMemory(100,0,10,'unknown'))})
test('tourism cost sensitivity reaches demand',()=>{const i={population:100,eligibility:1,attraction:1,cost:1,safety:1,access:1};assert.ok(configuredTravelDemand(i)<configuredTravelDemand(i,{travelCostSensitivity:1}))})
test('diplomatic rate reaches relation',()=>{const i={current:0,target:100,eventRate:0,years:1,min:-100,max:100};assert.ok(configuredDiplomaticRelation(i)<configuredDiplomaticRelation(i,{relationRate:1}))})
