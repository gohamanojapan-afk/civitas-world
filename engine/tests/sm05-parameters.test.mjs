import {test} from 'node:test'
import assert from 'node:assert/strict'
import {SM05_PARAMETERS,sm05ParameterValues} from '../src/models/sm05-parameters.mjs'
import {urbanAgglomeration,potentialIndustrialOutput} from '../src/models/sm05.mjs'
test('ten original provisional coefficients',()=>{assert.equal(SM05_PARAMETERS.filter(p=>p.history[0].reason.includes('§67')).length,10);assert.equal(SM05_PARAMETERS.length,16);assert.ok(SM05_PARAMETERS.every(p=>p.status==='PROVISIONAL'));assert.equal(sm05ParameterValues().annualDepreciation,.04)})
test('override is scoped and does not mutate defaults',()=>{assert.equal(sm05ParameterValues({agglomeration:0}).agglomeration,0);assert.equal(sm05ParameterValues().agglomeration,.15);assert.throws(()=>sm05ParameterValues({unknown:1}))})
test('coefficients feed existing kernels',()=>{const p=sm05ParameterValues({agglomeration:0});assert.equal(urbanAgglomeration(100,10,p.agglomeration),1);assert.equal(potentialIndustrialOutput(1,1,1,p.capitalExponent,p.laborExponent),1)})
