import {test} from 'node:test'
import assert from 'node:assert/strict'
import {diseaseCompartmentBalance,diseasePopulationResidual,rediscoveredKnowledge} from '../src/models/sm15.mjs'
test('compartment flows conserve living population plus deaths',()=>{let a=diseaseCompartmentBalance({S:80,E:10,I:8,R:2},{exposed:3,progressed:2,recovered:2,waned:1,deaths:1});assert.deepEqual(a,{S:78,E:11,I:7,R:3,deaths:1});assert.equal(diseasePopulationResidual([80,10,8,2],[a.S,a.E,a.I,a.R],a.deaths),0)})
test('reject competing outflows exceeding source',()=>assert.throws(()=>diseaseCompartmentBalance({S:0,E:0,I:2,R:0},{exposed:0,progressed:0,recovered:2,waned:0,deaths:1})))
test('zero population remains zero',()=>assert.deepEqual(diseaseCompartmentBalance({S:0,E:0,I:0,R:0},{exposed:0,progressed:0,recovered:0,waned:0,deaths:0}),{S:0,E:0,I:0,R:0,deaths:0}))
test('rediscovery does not create saved knowledge',()=>{assert.deepEqual(rediscoveredKnowledge(100,20,30),{saved:100,accessible:50,dormant:50});assert.throws(()=>rediscoveredKnowledge(100,20,81))})
