import {test} from 'node:test'
import assert from 'node:assert/strict'
import {potentialIndustrialOutput,constrainedIndustrialOutput,industrialInputRequirements,urbanLinkage,urbanAttractiveness,industrialProductivity,serviceOutput} from '../src/models/sm05.mjs'
test('potential production',()=>{assert.equal(potentialIndustrialOutput(2,4,9,.5,.5),12);assert.equal(potentialIndustrialOutput(2,0,9,.5,.5),0)})
test('essential input bottleneck',()=>{assert.equal(constrainedIndustrialOutput(100,80,[{available:30,perUnit:2}]),15);assert.equal(constrainedIndustrialOutput(100,80,[{available:0,perUnit:1}]),0)})
test('input proposal within stocks',()=>{const q=constrainedIndustrialOutput(100,80,[{available:30,perUnit:2},{available:20,perUnit:1}]);assert.deepEqual(industrialInputRequirements(q,[2,1]),[30,15])})
test('urban linkage',()=>assert.equal(urbanLinkage([1,0,0,0,0],[.2,.2,.2,.2,.2]),.2))
test('urban attraction costs',()=>assert.equal(urbanAttractiveness([1,1,1,1,2,1],[1,1,1,1,1,1]),1))
test('productivity denominators',()=>assert.deepEqual(industrialProductivity(100,20,0),{labor:5,capital:null}))
test('service capacity',()=>assert.equal(serviceOutput(100,80,60,90),60))
