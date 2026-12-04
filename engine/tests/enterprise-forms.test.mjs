import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ENTERPRISE_FORMS,enterpriseFormHazards} from '../src/models/enterprise-forms.mjs'
const candidate=(form,eligible=true)=>({form,eligible,axes:[0,0,0,0,0],weights:[1,1,1,1,1],base:2,slope:1})
test('all approved forms may coexist',()=>assert.deepEqual(enterpriseFormHazards(ENTERPRISE_FORMS.map(f=>candidate(f))).map(x=>x.hazard),Array(6).fill(1)))
test('institutional eligibility external',()=>assert.equal(enterpriseFormHazards([candidate('corporation',false)])[0].hazard,0))
test('duplicate forms rejected',()=>assert.throws(()=>enterpriseFormHazards([candidate('family'),candidate('family')])))
