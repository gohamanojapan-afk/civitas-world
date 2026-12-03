import {test} from 'node:test'
import assert from 'node:assert/strict'
import {resourceReserveAfter,resourceDiscoveryProbability,renewableResourceRate,maximumSustainableHarvest,extractionCost,resourceStrategicImportance,generalizedTransportCost} from '../src/models/sm02.mjs'
test('discovery does not create resources',()=>{assert.deepEqual(resourceReserveAfter(100,20,30,10),{actual:90,known:40});assert.throws(()=>resourceReserveAfter(100,20,81,0))})
test('discovery hazard',()=>assert.ok(Math.abs(resourceDiscoveryProbability(.1,[1,1,1,1],10)-(1-Math.exp(-1)))<1e-12))
test('renewable resource rate',()=>assert.equal(renewableResourceRate(50,100,.08,2),0))
test('maximum sustainable harvest',()=>assert.equal(maximumSustainableHarvest(100,.08),2))
test('extraction costs',()=>assert.equal(extractionCost([1,2,3,4,5]),15))
test('strategic importance',()=>assert.equal(resourceStrategicImportance([1,0,0,0,0,0],[.25,.2,.15,.15,.15,.1]),25))
test('legal transport costs',()=>{assert.equal(generalizedTransportCost(30,10,.1,5,20,0,true),82);assert.equal(generalizedTransportCost(30,10,.1,5,20,0,false),null)})
