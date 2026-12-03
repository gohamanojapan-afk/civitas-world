import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validateParameter,validateParameterRegistry} from '../src/models/parameter-contract.mjs'
const p={id:'test',meaning:'example',unit:'1/year',scope:'test',status:'PROVISIONAL',value:1,min:0,max:2,history:[{value:1,reason:'initial'}]}
test('valid provisional metadata',()=>assert.equal(validateParameter(p),true))
test('invalid range and status',()=>{assert.throws(()=>validateParameter({...p,value:3}));assert.throws(()=>validateParameter({...p,status:'UNKNOWN'}))})
test('history and duplicate validation',()=>{assert.throws(()=>validateParameter({...p,history:[]}));assert.throws(()=>validateParameterRegistry([p,p]))})
