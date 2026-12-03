import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cooperativeAdministration,governanceProfile,politicalGrievanceProfile,policyImplementation,stateFunctionTrajectory,administrativeCapacity} from '../src/models/sm07.mjs'
test('cooperative reach',()=>{assert.equal(cooperativeAdministration(.5,.5),.75);assert.equal(cooperativeAdministration(0,.5),.5)})
test('independent governance axes',()=>assert.deepEqual(governanceProfile([1,0,1,0,1,0]),[1,0,1,0,1,0]))
test('eight grievances',()=>{assert.equal(politicalGrievanceProfile(Array(8).fill(.5)).length,8);assert.throws(()=>politicalGrievanceProfile([1]),RangeError)})
test('policy resource bottleneck',()=>assert.equal(policyImplementation(1,.5,1,.8),.5))
test('asynchronous loss of functions',()=>{const r=stateFunctionTrajectory([{current:1,target:0,halfLife:2},{current:1,target:0,halfLife:150}],2);assert.equal(r[0],.5);assert.ok(r[1]>.98)})
test('fiscal resource shortage reduces administration',()=>assert.equal(administrativeCapacity({personnel:100,outputPerPerson:2,technology:1,efficiency:1,resources:.25}),50))
