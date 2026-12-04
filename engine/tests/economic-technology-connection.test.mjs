import {test} from 'node:test'
import assert from 'node:assert/strict'
import {economicTechnologyProjection as project} from '../src/models/economic-technology-connection.mjs'
const input={technology:{current:0,conditions:1,years:1,capacity:1},productivityGain:1,industry:{productivity:1,capital:100,labor:100,facility:1000,inputs:[{available:20,perUnit:2}]},transport:{freeFlowTime:10,volume:100,capacity:100}}
test('technology increases potential but cannot bypass material limit',()=>{const x=project(input);assert.ok(x.productivity>1);assert.equal(x.output,10);assert.equal(x.travelTime,11.5)})
test('zero gain does not increase productivity',()=>assert.equal(project({...input,productivityGain:0}).productivity,1))
test('invalid gain rejected',()=>assert.throws(()=>project({...input,productivityGain:-1})))
