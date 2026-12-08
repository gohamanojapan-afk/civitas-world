import {test} from 'node:test'
import assert from 'node:assert/strict'
import {prepareParameterDefaults} from '../src/models/parameter-contract.mjs'
import {SM07_PARAMETERS,sm07ParameterValues} from '../src/models/sm07-parameters.mjs'
test('validated static defaults are immutable and caller overrides remain isolated',()=>{
 const base=sm07ParameterValues(),copy=sm07ParameterValues()
 copy.supportHalfLife=999
 assert.deepEqual(sm07ParameterValues(),base)
 assert.equal(sm07ParameterValues({supportHalfLife:3}).supportHalfLife,3)
 assert.throws(()=>sm07ParameterValues({supportHalfLife:0}))
 assert.throws(()=>sm07ParameterValues({unknown:1}))
 assert.ok(Object.isFrozen(SM07_PARAMETERS)&&Object.isFrozen(SM07_PARAMETERS[0].history[0]))
 assert.throws(()=>prepareParameterDefaults([{id:'invalid'}]))
})
