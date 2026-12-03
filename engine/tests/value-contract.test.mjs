import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validateClassifiedValue,hierarchicalEvaluation} from '../src/models/value-contract.mjs'
test('unbounded accumulation and signed balance',()=>{assert.equal(validateClassifiedValue('accumulation',1e12),1e12);assert.equal(validateClassifiedValue('balance',-20),-20)})
test('class bounds and unknown types',()=>{assert.throws(()=>validateClassifiedValue('ratio',1.1));assert.throws(()=>validateClassifiedValue('stock',-1));assert.throws(()=>validateClassifiedValue('unknown',0))})
test('hierarchy retains individual scores',()=>{let r=hierarchicalEvaluation({id:'state',method:'mean',weights:[1,1],children:[{id:'economy',value:90},{id:'military',value:10}]});assert.equal(r.value,50);assert.deepEqual(r.children.map(x=>x.value),[90,10])})
test('duplicate identifiers rejected',()=>assert.throws(()=>hierarchicalEvaluation({id:'a',method:'minimum',children:[{id:'a',value:1}]})))
