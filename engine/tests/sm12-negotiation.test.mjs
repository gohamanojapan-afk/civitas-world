import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cooperationIndex,treatyComplianceProfile,acceptableNegotiationOptions,mediationCapacity,worldInfluenceConcentration,externalCapacity,diplomaticRelationAfter} from '../src/models/sm12.mjs'
test('common threat raises cooperation despite ideological difference',()=>{const w=[1,1,1,2,1,1];assert.ok(cooperationIndex([-1,1,0,1,0,0],w,0,1)>cooperationIndex([-1,1,0,0,0,0],w,0,1))})
test('intent and capacity independent',()=>assert.deepEqual(treatyComplianceProfile(1,0),{intent:1,capacity:0}))
test('negotiation requires all parties acceptance',()=>assert.deepEqual(acceptableNegotiationOptions([{utilities:[1,2]},{utilities:[3,-1]}],[0,0]),[{utilities:[1,2]}]))
test('mediation weighted axes',()=>assert.equal(mediationCapacity([1,0,1,0],[.25,.25,.25,.25]),.5))
test('world concentration separate by domain',()=>assert.deepEqual(worldInfluenceConcentration([[1,1],[1,0],[0,0],[1],[1,1],[1,0]]),[.5,1,null,1,.5,1]))
test('domestic burden reduces external capacity',()=>assert.equal(externalCapacity(100,.75),25))
test('diplomatic dynamics relax and preserve bounds',()=>{assert.equal(diplomaticRelationAfter(0,10,0,2,3,-100,100),6);assert.ok(diplomaticRelationAfter(0,100,1,0,1,-100,100)>60);assert.equal(diplomaticRelationAfter(90,90,0,20,1,-100,100),100)})
