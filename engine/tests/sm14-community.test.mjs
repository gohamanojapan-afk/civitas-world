import {test} from 'node:test'
import assert from 'node:assert/strict'
import {communityOrganizationAfter,residentEvaluation,primarySupportAfter,communityAidDependency,communityStateCapacity,domesticAdministrationBalance} from '../src/models/sm14.mjs'
import {stateFormationCapacity} from '../src/models/sm07.mjs'
test('organization grows or declines',()=>{assert.ok(communityOrganizationAfter(0,1,1,0,1)>.6);assert.ok(communityOrganizationAfter(1,0,1,1,1)<.4)})
test('resident evaluation external weights',()=>assert.equal(residentEvaluation([1,0,0,0,0,0,0],[.25,.2,.15,.15,.1,.1,.05]),.25))
test('primary support conserved',()=>{let a=primarySupportAfter([.5,.25,.25],[0,.5,.5],.5);assert.deepEqual(a,[.25,.375,.375]);assert.throws(()=>primarySupportAfter([1,1],[0,1],.5))})
test('dependency and autonomy independent',()=>assert.deepEqual(communityAidDependency(100,100,1),{dependency:1,autonomy:1}))
test('state formation delegates to SM07',()=>{let v=Array(6).fill(.5),w=Array(6).fill(1/6);assert.equal(communityStateCapacity(v,w),stateFormationCapacity(v,w))})
test('administrative deficit and surplus',()=>{assert.deepEqual(domesticAdministrationBalance([30,40],50),{demand:70,burden:1.4,unmet:20,remaining:0});assert.equal(domesticAdministrationBalance([10],20).remaining,10)})
